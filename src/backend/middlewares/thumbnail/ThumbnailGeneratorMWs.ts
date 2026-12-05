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
        // without the bits the frontend thinks the cover thumbnails exist and skips its throttled loader
        dir.directories?.forEach(sub => {
          if (sub.cache?.cover) {
            items.push({photo: sub.cache.cover, directory: sub.cache.cover.directory ?? sub});
          }
        });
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
    // path.join/relative are slow when called for every photo, so it runs once per folder
    const byFolder = new Map<string, MediaDTO[]>();
    for (const {photo, directory} of items) {
      const key = directory.path + '\n' + directory.name;
      let photos = byFolder.get(key);
      if (!photos) {
        photos = [];
        byFolder.set(key, photos);
      }
      photos.push(photo);
    }

    await Promise.all([...byFolder.entries()].map(async ([key, photos]) => {
      const [dirPath, dirName] = key.split('\n');
      // a missing folder only means that no thumbnail was generated there yet
      const existing = new Set(await fsp.readdir(path.join(ProjectPath.TranscodedFolder, dirPath, dirName))
        .catch((): string[] => []));
      for (const photo of photos) {
        for (const entry of entries) {
          if (!existing.has(PhotoProcessing.generateConvertedFileName(photo.name, entry.size))) {
            photo.missingThumbnails = (photo.missingThumbnails ?? 0) + entry.bit;
          }
        }
      }
    }));
  }
}

