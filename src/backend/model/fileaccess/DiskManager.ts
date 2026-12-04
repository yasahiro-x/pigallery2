import {Dirent, promises as fsp, Stats} from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {DirectoryCacheDTO, DirectoryPathDTO, ParentDirectoryDTO, SubDirectoryDTO,} from '../../../common/entities/DirectoryDTO';
import {PhotoDTO} from '../../../common/entities/PhotoDTO';
import {ProjectPath} from '../../ProjectPath';
import {Config} from '../../../common/config/private/Config';
import {VideoDTO} from '../../../common/entities/VideoDTO';
import {FileDTO} from '../../../common/entities/FileDTO';
import {Logger} from '../../Logger';
import {VideoProcessing} from './fileprocessing/VideoProcessing';
import {PhotoProcessing} from './fileprocessing/PhotoProcessing';
import {Utils} from '../../../common/Utils';
import {SupportedFormats} from '../../../common/SupportedFormats';
import {MDFileDTO} from '../../../common/entities/MDFileDTO';
import {MetadataLoader} from './MetadataLoader';
import {NotificationManager} from '../NotifocationManager';
import {ExtensionDecorator} from '../extension/ExtensionDecorator';
import {SessionManager} from '../database/SessionManager';


const LOG_TAG = '[DiskManager]';

/**
 * Placeholder for the fields of a scanned DTO that are set later: the ids and parents when the directory is saved,
 * the directory of the files by DirectoryDTOUtils.addReferences. Also the metadata of media scanned with noMetadata.
 */
const UNSET = null as unknown as never;
declare const global: { gc: () => void };

export class DiskManager {
  // files read at once while scanning a directory
  private static readonly SCAN_CONCURRENCY = Math.min(8, Math.max(2, os.availableParallelism()));

  public static calcLastModified(stat: Stats): number {
    return Math.max(stat.ctime.getTime(), stat.mtime.getTime());
  }

  public static getDTOFromPath(relativeDirectoryName: string): DirectoryPathDTO {
    return {
      path: this.pathFromRelativeDirName(relativeDirectoryName),
      name: DiskManager.dirName(relativeDirectoryName)
    };
  }

  public static normalizeDirPath(dirPath: string): string {
    return path.normalize(path.join('.' + path.sep, dirPath));
  }

  public static pathFromRelativeDirName(relativeDirectoryName: string): string {
    return path.join(
      path.dirname(this.normalizeDirPath(relativeDirectoryName)),
      path.sep
    );
  }

  public static pathFromParent(parent: { path: string; name: string }): string {
    return path.join(
      this.normalizeDirPath(path.join(parent.path, parent.name)),
      path.sep
    );
  }

  public static dirName(dirPath: string): string {
    if (dirPath.trim().length === 0) {
      return '.';
    }
    return path.basename(dirPath);
  }

  private static globToRegex(glob: string): RegExp {
    const regexStr = '^' + glob
      .replace(/[.+^${}()|[\]\\]/g, '\\$&') // escape regex special chars (except * and ?)
      .replace(/\*/g, '.*')                   // * matches any number of any chars
      .replace(/\?/g, '.') +                  // ? matches exactly one char
      '$';
    return new RegExp(regexStr);
  }

  public static excludeFile(filename: string): boolean {
    if (Config.Indexing.excludeFilenameList.length === 0) {
      return false;
    }
    for (const glob of Config.Indexing.excludeFilenameList) {
      if (DiskManager.globToRegex(glob).test(filename)) {
        return true;
      }
    }
    return false;
  }

  @ExtensionDecorator(e => e.gallery.DiskManager.excludeDir)
  public static async excludeDir(dir: {
    name: string,
    parentDirRelativeName: string,
    parentDirAbsoluteName: string
  }): Promise<boolean> {
    if (
      Config.Indexing.excludeFolderList.length === 0 &&
      Config.Indexing.excludeFileList.length === 0
    ) {
      return false;
    }
    const absoluteName = path.normalize(path.join(dir.parentDirAbsoluteName, dir.name));
    const relativeName = path.normalize(path.join(dir.parentDirRelativeName, dir.name));

    for (const exclude of Config.Indexing.excludeFolderList) {
      if (exclude.startsWith('/')) {
        if (exclude === absoluteName) {
          return true;
        }
      } else if (exclude.includes('/')) {
        if (path.normalize(exclude) === relativeName) {
          return true;
        }
      } else {
        if (DiskManager.globToRegex(exclude).test(dir.name)) {
          return true;
        }
      }
    }
    // exclude dirs that have the given files (like .ignore)
    for (const exclude of Config.Indexing.excludeFileList) {
      try {
        await fsp.access(path.join(absoluteName, exclude));
        return true;
      } catch {
        // ignoring errors
      }
    }

    return false;
  }

  public static async scanDirectoryNoMetadata(
    relativeDirectoryName: string,
    settings: DirectoryScanSettings = {}
  ): Promise<ParentDirectoryDTO<FileDTO>> {
    settings.noMetadata = true;
    return (await this.scanDirectory(
      relativeDirectoryName,
      settings
    ));
  }

  @ExtensionDecorator(e => e.gallery.DiskManager.scanDirectory)
  public static async scanDirectory(
    relativeDirectoryName: string,
    settings: DirectoryScanSettings = {}
  ): Promise<ParentDirectoryDTO> {
    Logger.silly(LOG_TAG, 'scanning directory:', relativeDirectoryName);
    relativeDirectoryName = this.normalizeDirPath(relativeDirectoryName);
    if (!ProjectPath.isInsideImageFolder(relativeDirectoryName)) {
      throw new Error('Directory is outside of the image folder: ' + relativeDirectoryName);
    }
    const dto = this.getDTOFromPath(relativeDirectoryName);

    const absoluteDirectoryName = path.join(
      ProjectPath.ImageFolder,
      relativeDirectoryName
    );

    const stat = await fsp.stat(
      path.join(ProjectPath.ImageFolder, relativeDirectoryName)
    );
    const cache: DirectoryCacheDTO = {
      projectionKey: SessionManager.NO_PROJECTION_KEY,
      mediaCount: 0,
      cover: null,
      valid: false
    };
    const directory: ParentDirectoryDTO = {
      id: UNSET,
      parent: UNSET,
      name: dto.name,
      path: dto.path,
      lastModified: this.calcLastModified(stat),
      directories: [],
      isPartial: settings.coverOnly === true,
      media: [],
      metaFile: [],
      cache
    };
    if (!settings.coverOnly) {
      directory.lastScanned = Date.now();
    }

    // nothing to scan, we are here for the empty dir
    if (
      settings.noPhoto === true &&
      settings.noMetaFile === true &&
      settings.noVideo === true
    ) {
      return directory;
    }
    const entries = await fsp.readdir(absoluteDirectoryName, {withFileTypes: true});
    // the sidecar lookup of the media uses this instead of a file system call per candidate
    const dirEntries = new Set(entries.map(e => e.name));

    // sorting the entries out needs no file system call, except for symlinks
    const toScan: { kind: 'dir' | 'photo' | 'video' | 'metaFile', name: string, fullPath: string }[] = [];
    for (const entry of entries) {
      const file = entry.name;
      const fullFilePath = path.normalize(path.join(absoluteDirectoryName, file));
      const isDirectory = await DiskManager.isDirectory(entry, fullFilePath);
      if (isDirectory === null) {
        continue;
      }
      if (isDirectory) {
        if (settings.noDirectory !== true && settings.coverOnly !== true) {
          toScan.push({kind: 'dir', name: file, fullPath: fullFilePath});
        }
      } else if (DiskManager.excludeFile(file)) {
        continue;
      } else if (PhotoProcessing.isPhoto(fullFilePath)) {
        if (settings.noPhoto === true) {
          continue;
        }
        toScan.push({kind: 'photo', name: file, fullPath: fullFilePath});
        if (settings.coverOnly === true) {
          // the first photo is the cover
          break;
        }
      } else if (VideoProcessing.isVideo(fullFilePath)) {
        if (Config.Media.Video.enabled !== false && settings.noVideo !== true && settings.coverOnly !== true) {
          toScan.push({kind: 'video', name: file, fullPath: fullFilePath});
        }
      } else if (DiskManager.isMetaFile(fullFilePath)) {
        if (DiskManager.isEnabledMetaFile(fullFilePath) && settings.noMetaFile !== true && settings.coverOnly !== true) {
          toScan.push({kind: 'metaFile', name: file, fullPath: fullFilePath});
        }
      }
      // anything else (e.g. .txt, .db, unfinished .part downloads) is ignored without touching the disk
    }

    // reading the metadata waits mostly on the disk and on sharp/ffprobe: read several files at once
    let count = 0;
    const scanned = await Utils.mapWithConcurrency(toScan, DiskManager.SCAN_CONCURRENCY,
      async ({kind, name, fullPath}): Promise<SubDirectoryDTO | PhotoDTO | VideoDTO | FileDTO | null> => {
        if (++count % 1000 === 0 && global.gc) {
          Logger.silly(LOG_TAG, 'Triggering gc after scanning ', count, ' files in dir: ', relativeDirectoryName);
          global.gc();
        }
        try {
          switch (kind) {
            case 'dir':
              if (await DiskManager.excludeDir({
                name,
                parentDirRelativeName: relativeDirectoryName,
                parentDirAbsoluteName: absoluteDirectoryName
              })) {
                return null;
              }
              // create cover directory
              return await DiskManager.scanDirectory(
                path.join(relativeDirectoryName, name),
                {coverOnly: true}
              );
            case 'photo':
            case 'video': {
              // the id is set when the media is saved to the DB
              const media: Omit<PhotoDTO | VideoDTO, 'id'> = {
                name,
                directory: UNSET,
                metadata:
                  settings.noMetadata === true
                    ? UNSET
                    : kind === 'photo'
                      ? await MetadataLoader.loadPhotoMetadata(fullPath, dirEntries)
                      : await MetadataLoader.loadVideoMetadata(fullPath, dirEntries),
              };
              return media as PhotoDTO | VideoDTO;
            }
            case 'metaFile':
              return {name, directory: UNSET} as Omit<FileDTO, 'id'> as FileDTO;
          }
        } catch (e) {
          if (kind === 'dir') {
            NotificationManager.warning(
              'Unknown directory reading error, skipping: ' + path.join(relativeDirectoryName, name),
              String(e)
            );
            console.error(e);
          } else {
            Logger.warn(LOG_TAG, 'Media loading error, skipping: ' + fullPath + ', reason: ' + String(e));
          }
          return null;
        }
      });

    toScan.forEach(({kind}, i) => {
      const item = scanned[i];
      if (item === null) {
        return;
      }
      switch (kind) {
        case 'dir':
          directory.directories.push(item as SubDirectoryDTO);
          break;
        case 'photo':
          if (!cache.cover) {
            cache.cover = {
              ...Utils.clone(item as PhotoDTO),
              directory: {
                path: directory.path,
                name: directory.name,
              }
            };
          }
          // add the cover photo to the list of media, so it will be saved to the DB
          // and can be queried to populate covers,
          // otherwise we do not return media list that is only partial
          directory.media.push(item as PhotoDTO);
          break;
        case 'video':
          directory.media.push(item as VideoDTO);
          break;
        case 'metaFile':
          directory.metaFile.push(item as FileDTO);
          break;
      }
    });

    cache.mediaCount = directory.media.length;
    // TODO: cache is now calculated purely though DB after indexing of the directory is done.
    // Delete is with caution (double check if it still indeed not used)
    if (!directory.isPartial && !settings.noMetadata) {
      let youngestMedia = Number.MAX_SAFE_INTEGER;
      let oldestMedia = Number.MIN_SAFE_INTEGER;

      directory.media.forEach((m) => {
          const time = Utils.getTimeMS(m.metadata.creationDate, m.metadata.creationDateOffset, Config.Gallery.ignoreTimestampOffset);
          youngestMedia = Math.min(time, youngestMedia);
          oldestMedia = Math.max(time, oldestMedia);
        }
      );
      cache.youngestMedia = youngestMedia;
      cache.oldestMedia = oldestMedia;

      directory.metaFile.forEach(mf => {
        if (DiskManager.isMarkdown(mf.name)) {
          (mf as MDFileDTO).date = youngestMedia;
        }
      });
    }

    return directory;
  }


  /**
   * Whether a folder entry is a directory: null if it can't be read (e.g. a dangling symlink, or deleted since the listing).
   * Only symlinks and file systems that don't tell the type of the entries need a stat.
   */
  private static async isDirectory(entry: Dirent, fullPath: string): Promise<boolean | null> {
    if (entry.isDirectory()) {
      return true;
    }
    if (entry.isFile()) {
      return false;
    }
    try {
      return (await fsp.stat(fullPath)).isDirectory();
    } catch (e) {
      Logger.warn(LOG_TAG, 'Cannot read file, skipping: ' + fullPath + ', reason: ' + String(e));
      return null;
    }
  }

  private static isMetaFile(fullPath: string): boolean {
    return SupportedFormats.WithDots.MetaFiles.indexOf(path.extname(fullPath).toLowerCase()) !== -1;
  }

  private static isEnabledMetaFile(fullPath: string): boolean {
    const extension = path.extname(fullPath).toLowerCase();

    switch (extension) {
      case '.md':
        return Config.MetaFile.markdown;
      case '.pg2conf':
        return Config.MetaFile.pg2conf;
    }

    return false;
  }

  private static isMarkdown(fullPath: string): boolean {
    const extension = path.extname(fullPath).toLowerCase();

    return extension == '.md';
  }
}

export interface DirectoryScanSettings {
  coverOnly?: boolean;
  noMetaFile?: boolean;
  noVideo?: boolean;
  noPhoto?: boolean;
  noDirectory?: boolean;
  noMetadata?: boolean; // skip parsing images for metadata like exif, iptc
  noChildDirPhotos?: boolean;
}
