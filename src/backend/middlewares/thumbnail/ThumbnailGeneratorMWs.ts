import * as path from 'node:path';
import {promises as fsp} from 'node:fs';
import {NextFunction, Request, Response} from 'express';
import {ErrorCodes, ErrorDTO} from '../../../common/entities/Error';
import {ContentWrapper} from '../../../common/entities/ContentWrapper';
import {DirectoryPathDTO} from '../../../common/entities/DirectoryDTO';
import {ProjectPath} from '../../ProjectPath';
import {Config} from '../../../common/config/private/Config';
import {ThumbnailSourceType} from '../../model/fileaccess/PhotoWorker';
import {MediaDTO} from '../../../common/entities/MediaDTO';
import {PhotoProcessing} from '../../model/fileaccess/fileprocessing/PhotoProcessing';
import {ServerTime} from '../ServerTimingMWs';
import {RequestParams} from '../RequestParams';

export class ThumbnailGeneratorMWs {
  @ServerTime('2.th', 'Thumbnail decoration')
  public static async addThumbnailInformation(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    if (!req.resultPipe) {
      return next();
    }

    try {
      const cw: ContentWrapper = req.resultPipe;
      if (cw.notModified === true) {
        return next();
      }

      const items: { photo: MediaDTO, directory: DirectoryPathDTO }[] = [];
      const dir = cw.directory;
      if (dir) {
        dir.media?.forEach(photo => items.push({photo, directory: dir}));
        if (dir.cache?.cover) {
          // the cover can be in a subfolder
          items.push({photo: dir.cache.cover, directory: dir.cache.cover.directory ?? dir});
        }
      }
      cw.searchResult?.media?.forEach(photo => items.push({photo, directory: photo.directory}));
      await ThumbnailGeneratorMWs.addThInfoToPhotos(items);
    } catch (error) {
      console.error(error);
      return next(
        new ErrorDTO(
          ErrorCodes.INTERNAL,
          'error during postprocessing result (adding thumbnail info)',
          String(error)
        )
      );
    }

    return next();
  }

  public static generateThumbnailFactory(
    sourceType: ThumbnailSourceType
  ): (req: Request, res: Response, next: NextFunction) => Promise<void> {
    return async (
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> => {
      if (!req.resultPipe) {
        return next();
      }

      // load parameters
      const mediaPath = req.resultPipe as string;
      let size: number =
        parseInt(RequestParams.get(req, 'size') ?? '', 10) ||
        Config.Media.Photo.thumbnailSizes[0];

      // validate size
      if (Config.Media.Photo.thumbnailSizes.indexOf(size) === -1) {
        size = Config.Media.Photo.thumbnailSizes[0];
      }

      try {
        req.resultPipe = await PhotoProcessing.generateThumbnail(
          mediaPath,
          size,
          sourceType,
          false
        );
        return next();
      } catch (error) {
        return next(
          new ErrorDTO(
            ErrorCodes.THUMBNAIL_GENERATION_ERROR,
            'Error during generating thumbnail: ' + RequestParams.get(req, 'mediaPath'),
            'Failed on ' + mediaPath + ': ' + String(error)
          )
        );
      }
    };
  }

  public static generateIconFactory(
    sourceType: ThumbnailSourceType
  ): (req: Request, res: Response, next: NextFunction) => Promise<void> {
    return async (
      req: Request,
      res: Response,
      next: NextFunction
    ): Promise<void> => {
      if (!req.resultPipe) {
        return next();
      }

      // load parameters
      const mediaPath = req.resultPipe as string;
      const size: number = Config.Media.Photo.iconSize;

      try {
        req.resultPipe = await PhotoProcessing.generateThumbnail(
          mediaPath,
          size,
          sourceType,
          true
        );
        return next();
      } catch (error) {
        return next(
          new ErrorDTO(
            ErrorCodes.THUMBNAIL_GENERATION_ERROR,
            'Error during generating thumbnail: ' + RequestParams.get(req, 'mediaPath'),
            'Failed on ' + mediaPath + ': ' + String(error)
          )
        );
      }
    };
  }

  /**
   * Sets the missingThumbnails bits. Reads each thumbnail folder once, asynchronously,
   * instead of checking every thumbnail size of every photo with a blocking existsSync.
   */
  private static async addThInfoToPhotos(items: { photo: MediaDTO, directory: DirectoryPathDTO }[]): Promise<void> {
    const entries = Config.Media.Photo.generateThumbnailMapEntries();
    const folders = new Map<string, Promise<Set<string>>>();
    const readFolder = (folder: string): Promise<Set<string>> => {
      let files = folders.get(folder);
      if (!files) {
        // a missing folder only means that no thumbnail was generated there yet
        files = fsp.readdir(folder).then(f => new Set(f), (): Set<string> => new Set());
        folders.set(folder, files);
      }
      return files;
    };

    await Promise.all(items.map(async ({photo, directory}) => {
      const fullMediaPath = path.join(ProjectPath.ImageFolder, directory.path, directory.name, photo.name);
      const paths = entries.map(e => PhotoProcessing.generateConvertedPath(fullMediaPath, e.size));
      const existing = await readFolder(path.dirname(paths[0]));
      for (let i = 0; i < entries.length; ++i) {
        if (!existing.has(path.basename(paths[i]))) {
          photo.missingThumbnails = (photo.missingThumbnails ?? 0) + entries[i].bit;
        }
      }
    }));
  }
}

