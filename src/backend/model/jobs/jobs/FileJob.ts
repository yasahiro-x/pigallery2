import {Job} from './Job';
import * as path from 'node:path';
import {Logger} from '../../../Logger';
import {Config} from '../../../../common/config/private/Config';
import {FileDTO} from '../../../../common/entities/FileDTO';
import {SQLConnection} from '../../database/SQLConnection';
import {MediaEntity} from '../../database/enitites/MediaEntity';
import {PhotoEntity} from '../../database/enitites/PhotoEntity';
import {VideoEntity} from '../../database/enitites/VideoEntity';
import {backendTexts} from '../../../../common/BackendTexts';
import {ProjectPath} from '../../../ProjectPath';
import {DirectoryBaseDTO, DirectoryDTOUtils} from '../../../../common/entities/DirectoryDTO';
import {DirectoryScanSettings, DiskManager} from '../../fileaccess/DiskManager';
import {DynamicConfig} from '../../../../common/entities/DynamicConfig';

const LOG_TAG = '[FileJob]';

/**
 * Abstract class for thumbnail creation, file deleting etc.
 */
export abstract class FileJob<S extends { indexedOnly?: boolean } = { indexedOnly?: boolean }> extends Job<S> {
  public readonly ConfigTemplate: DynamicConfig[] = [];
  directoryQueue: string[] = [];
  fileQueue: string[] = [];
  private readonly inProgress = new Set<Promise<void>>();
  DBProcessing = {
    lastId: 0, // the batches are loaded by id: an offset would skip files when rows leave the DB meanwhile
    hasMoreMedia: true,
    initiated: false
  };


  protected constructor(private scanFilter: DirectoryScanSettings) {
    super();
    this.scanFilter.noChildDirPhotos = true;
    // the jobs process media only
    this.scanFilter.noMetaFile = true;
    this.ConfigTemplate.push({
      id: 'indexedOnly',
      type: 'boolean',
      name: backendTexts.indexedFilesOnly.name,
      description: backendTexts.indexedFilesOnly.description,
      defaultValue: true,
    });

  }


  override get LOG_TAG(): string {
    return '[FileJob]';
  }

  protected async init(): Promise<void> {
    // a stopped run may still have files in progress
    await Promise.all(this.inProgress);
    this.directoryQueue = [];
    this.fileQueue = [];
    this.DBProcessing = {
      lastId: 0,
      hasMoreMedia: true,
      initiated: false
    };
    this.directoryQueue.push('/');
  }

  protected async filterMediaFiles(files: FileDTO[]): Promise<FileDTO[]> {
    return files;
  }

  protected abstract shouldProcess(filePath: string): Promise<boolean>;

  protected abstract processFile(filePath: string): Promise<void>;

  protected async step(): Promise<boolean> {
    if (
      this.fileQueue.length === 0 &&
      ((this.directoryQueue.length === 0 && !this.config.indexedOnly) ||
        (this.config.indexedOnly &&
          this.DBProcessing.hasMoreMedia === false))) {
      if (this.inProgress.size > 0) {
        await Promise.race(this.inProgress);
        return true;
      }
      return false;
    }


    if (!this.config.indexedOnly) {
      const directory = this.directoryQueue.shift();
      if (directory !== undefined) {
        await this.loadADirectoryFromDisk(directory);
        return true;
      } else if (this.fileQueue.length > 0) {
        this.Progress.Left = this.fileQueue.length;
      }
    } else {
      if (!this.DBProcessing.initiated) {
        this.Progress.log('Counting files from db');
        Logger.silly(LOG_TAG, 'Counting files from db');
        this.Progress.All = await this.countMediaFromDB();
        this.Progress.log('Found:' + this.Progress.All);
        Logger.silly(LOG_TAG, 'Found:' + this.Progress.All);
        this.DBProcessing.initiated = true;
        return true;
      }
      if (this.fileQueue.length === 0) {
        await this.loadMediaFilesFromDB();
        return true;
      }
    }

    // keeps as many files in progress as the job can run in parallel, and a step ends when one of them is done:
    // a slow file (a big photo, a video) does not hold back the others
    while (this.fileQueue.length > 0 && this.inProgress.size < Math.max(1, this.concurrency)) {
      const processing: Promise<void> = this.processFileWithProgress(this.fileQueue.shift()!)
        .finally(() => this.inProgress.delete(processing));
      this.inProgress.add(processing);
    }
    if (this.inProgress.size > 0) {
      await Promise.race(this.inProgress);
    }
    return true;
  }

  /**
   * How many files the job processes at once.
   */
  protected get concurrency(): number {
    return 1;
  }

  private async processFileWithProgress(filePath: string): Promise<void> {
    try {
      if ((await this.shouldProcess(filePath)) === true) {
        this.Progress.Processed++;
        this.Progress.log('processing: ' + filePath);
        await this.processFile(filePath);
      } else {
        this.Progress.log('skipping: ' + filePath);
        this.Progress.Skipped++;
      }
    } catch (e) {
      console.error(e);
      Logger.error(
        LOG_TAG,
        'Error during processing file:' + filePath + ', ' + String(e)
      );
      this.Progress.log(
        'Error during processing file:' + filePath + ', ' + String(e)
      );
    }
  }

  private async loadADirectoryFromDisk(directory: string): Promise<void> {
    this.Progress.log('scanning directory: ' + directory);
    const scanned = await DiskManager.scanDirectoryNoMetadata(
      directory,
      this.scanFilter
    );
    for (const item of scanned.directories) {
      this.directoryQueue.push(path.join(item.path, item.name));
    }
    DirectoryDTOUtils.addReferences(scanned as DirectoryBaseDTO);
    if (this.scanFilter.noPhoto !== true || this.scanFilter.noVideo !== true) {
      const scannedAndFiltered = await this.filterMediaFiles(scanned.media);
      const skipped = scanned.media.length - scannedAndFiltered.length;
      if (skipped > 0) {
        this.Progress.log('batch skipping: ' + skipped);
        this.Progress.Skipped += skipped;
      }
      for (const item of scannedAndFiltered) {
        this.fileQueue.push(
          path.join(
            ProjectPath.ImageFolder,
            item.directory.path,
            item.directory.name,
            item.name
          )
        );
      }
    }
  }

  private async loadMediaFilesFromDB(): Promise<void> {
    if (this.scanFilter.noVideo === true && this.scanFilter.noPhoto === true) {
      this.DBProcessing.hasMoreMedia = false;
      return;
    }

    const logStr = `Loading next batch of files from db. After id: ${this.DBProcessing.lastId}, looking for more: ${Config.Jobs.mediaProcessingBatchSize}`;
    this.Progress.log(logStr);
    Logger.silly(LOG_TAG, logStr);

    const connection = await SQLConnection.getConnection();
    const result = await connection
      .getRepository(this.mediaEntity)
      .createQueryBuilder('media')
      .select(['media.id', 'media.name', 'directory.name', 'directory.path'])
      .leftJoin('media.directory', 'directory')
      .where('media.id > :lastId', {lastId: this.DBProcessing.lastId})
      .orderBy('media.id', 'ASC')
      .limit(Config.Jobs.mediaProcessingBatchSize)
      .getMany();

    this.DBProcessing.hasMoreMedia = result.length > 0;
    if (result.length > 0) {
      this.DBProcessing.lastId = result[result.length - 1].id;
    }
    const scannedAndFiltered = await this.filterMediaFiles(result);
    const skipped = result.length - scannedAndFiltered.length;
    if (skipped > 0) {
      this.Progress.log('batch skipping: ' + skipped);
      this.Progress.Skipped += skipped;
    }
    for (const item of scannedAndFiltered) {
      this.fileQueue.push(
        path.join(
          ProjectPath.ImageFolder,
          item.directory.path,
          item.directory.name,
          item.name
        )
      );
    }
  }

  private get mediaEntity(): typeof MediaEntity | typeof PhotoEntity | typeof VideoEntity {
    if (this.scanFilter.noVideo === true) {
      return PhotoEntity;
    }
    if (this.scanFilter.noPhoto === true) {
      return VideoEntity;
    }
    return MediaEntity;
  }

  private async countMediaFromDB(): Promise<number> {
    if (this.scanFilter.noVideo === true && this.scanFilter.noPhoto === true) {
      return 0;
    }
    const connection = await SQLConnection.getConnection();
    return await connection.getRepository(this.mediaEntity).createQueryBuilder('media').getCount();
  }
}
