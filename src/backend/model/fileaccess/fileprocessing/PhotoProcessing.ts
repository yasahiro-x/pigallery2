import * as path from 'node:path';
import {constants as fsConstants, promises as fsp} from 'node:fs';
import * as os from 'node:os';
import * as crypto from 'node:crypto';
import {ProjectPath} from '../../../ProjectPath';
import {Config} from '../../../../common/config/private/Config';
import {MediaRendererInput, PhotoWorker, SvgRendererInput, ThumbnailSourceType,} from '../PhotoWorker';
import {ITaskExecuter, TaskExecuter} from '../TaskExecuter';
import {SupportedFormats} from '../../../../common/SupportedFormats';
import {SVGIconConfig} from '../../../../common/config/public/ClientConfig';

export class PhotoProcessing {
  private static initDone = false;
  private static taskQueInstance: ITaskExecuter<MediaRendererInput | SvgRendererInput, void> | null = null;

  private static get taskQue(): ITaskExecuter<MediaRendererInput | SvgRendererInput, void> {
    if (!this.taskQueInstance) {
      throw new Error('PhotoProcessing is not initialized');
    }
    return this.taskQueInstance;
  }
  /**
   * Set at startup by ConfigDiagnostics: libvips can be built without an AVIF encoder (e.g. Debian without libheif-plugin-aomenc).
   */
  public static avifThumbnails = false;

  public static init(): void {
    if (this.initDone === true) {
      return;
    }

    Config.Media.Photo.concurrentThumbnailGenerations = Math.max(
      1,
      os.cpus().length - 1
    );

    if (Config.Media.Photo.concurrentThumbnailGenerationsLimit > 0) {
      Config.Media.Photo.concurrentThumbnailGenerations = Math.min(Config.Media.Photo.concurrentThumbnailGenerations, Config.Media.Photo.concurrentThumbnailGenerationsLimit);
    }

    this.taskQueInstance = new TaskExecuter(
      Config.Media.Photo.concurrentThumbnailGenerations,
      (input): Promise<void> => PhotoWorker.render(input)
    );

    this.initDone = true;
  }

  public static generateConvertedPath(mediaPath: string, size: number): string {
    return path.join(
      ProjectPath.TranscodedFolder,
      ProjectPath.getRelativePathToImages(path.dirname(mediaPath)),
      PhotoProcessing.generateConvertedFileName(path.basename(mediaPath), size)
    );
  }

  /**
   * The file name part of generateConvertedPath. Cheap, so listings can call it for every photo and size.
   */
  public static generateConvertedFileName(fileName: string, size: number): string {
    const animated = Config.Media.Photo.animateGif && fileName.toLowerCase().endsWith('.gif');
    return fileName + '_' + size + 'q' + Config.Media.Photo.quality +
      (animated ? 'anim' : '') +
      (Config.Media.Photo.smartSubsample ? 'cs' : '') +
      PhotoProcessing.convertedExtension(fileName);
  }

  /**
   * Photo thumbnails are AVIF: much smaller at the same look. Videos (ffmpeg writes their frame) and animated gifs stay WebP.
   */
  private static convertedExtension(fileName: string): string {
    const animated = Config.Media.Photo.animateGif && fileName.toLowerCase().endsWith('.gif');
    return PhotoProcessing.avifThumbnails && !animated && PhotoProcessing.isPhoto(fileName)
      ? '.avif' : '.webp';
  }

  /**
   * Tells if the path is valid with the current config
   * @param convertedPath
   */
  public static async isValidConvertedPath(
    convertedPath: string
  ): Promise<boolean> {
    const origFilePath = path.join(
      ProjectPath.ImageFolder,
      path.relative(
        ProjectPath.TranscodedFolder,
        convertedPath.substring(0, convertedPath.lastIndexOf('_'))
      )
    );

    let nextIndex = convertedPath.lastIndexOf('_') + 1;

    const sizeStr = convertedPath.substring(
      nextIndex,
      convertedPath.lastIndexOf('q')
    );
    nextIndex = convertedPath.lastIndexOf('q') + 1;

    const size = parseInt(sizeStr, 10);

    if (
      (size + '').length !== sizeStr.length ||
      (Config.Media.Photo.thumbnailSizes.indexOf(size) === -1)
    ) {
      return false;
    }

    if (path.extname(convertedPath) !== PhotoProcessing.convertedExtension(path.basename(origFilePath))) {
      return false;
    }

    const qualityStr = convertedPath.substring(nextIndex,
      nextIndex + convertedPath.substring(nextIndex).search(/[A-Za-z]/)); // end of quality string

    const quality = parseInt(qualityStr, 10);

    if ((quality + '').length !== qualityStr.length ||
      quality !== Config.Media.Photo.quality) {
      return false;
    }


    nextIndex += qualityStr.length;


    const lowerExt = path.extname(origFilePath).toLowerCase();
    const shouldBeAnimated = Config.Media.Photo.animateGif && lowerExt == '.gif';
    if (shouldBeAnimated) {
      if (convertedPath.substring(
        nextIndex,
        nextIndex + 'anim'.length
      ) != 'anim') {
        return false;
      }
      nextIndex += 'anim'.length;
    }


    if (Config.Media.Photo.smartSubsample) {
      if (convertedPath.substring(
        nextIndex,
        nextIndex + 2
      ) != 'cs') {
        return false;
      }
      nextIndex += 2;
    }

    if (convertedPath.substring(
      nextIndex
    ).toLowerCase() !== path.extname(convertedPath)) {
      return false;
    }


    try {
      await fsp.access(origFilePath, fsConstants.R_OK);
    } catch {
      return false;
    }

    return true;
  }


  static async convertedPhotoExist(
    mediaPath: string,
    size: number
  ): Promise<boolean> {
    // generate thumbnail path
    const outPath = PhotoProcessing.generateConvertedPath(mediaPath, size);

    // check if file already exist
    try {
      await fsp.access(outPath, fsConstants.R_OK);
      return true;
    } catch {
      // ignoring errors
    }
    return false;
  }


  public static async generateThumbnail(
    mediaPath: string,
    size: number,
    sourceType: ThumbnailSourceType,
    makeSquare: boolean
  ): Promise<string> {
    // generate thumbnail path
    const outPath = PhotoProcessing.generateConvertedPath(mediaPath, size);

    // check if file already exist
    try {
      await fsp.access(outPath, fsConstants.R_OK);
      return outPath;
    } catch {
      // ignoring errors
    }

    // run on other thread
    const input = {
      type: sourceType,
      mediaPath,
      size,
      outPath,
      makeSquare,
      useLanczos3: Config.Media.Photo.useLanczos3,
      quality: Config.Media.Photo.quality,
      smartSubsample: Config.Media.Photo.smartSubsample,
      sharpOptions: Config.Media.Photo.sharpOptions,
      // only gifs keep their animation (in a WebP); other animated photos get their first frame, like generateConvertedFileName expects
      animate: Config.Media.Photo.animateGif && path.extname(mediaPath).toLowerCase() === '.gif'
    } as MediaRendererInput;

    const outDir = path.dirname(outPath);

    await fsp.mkdir(outDir, {recursive: true});
    await this.taskQue.execute(input);
    return outPath;
  }

  public static isPhoto(fullPath: string): boolean {
    const extension = path.extname(fullPath).toLowerCase();
    return SupportedFormats.WithDots.Photos.indexOf(extension) !== -1;
  }

  public static async renderSVG(
    svgIcon: SVGIconConfig,
    outPath: string,
    color = '#000'
  ): Promise<string> {
    const size = 256;
    return this.renderSVGString(`<svg fill="${color}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"
viewBox="${svgIcon.viewBox || '0 0 512 512'}">d="${svgIcon.items}</svg>`, size, outPath);
  }

  /**
   * Renders the svg to a size x size png. The file name gets the hash of the svg, so a changed svg is a new file.
   */
  public static async renderSVGString(
    svgString: string,
    size: number,
    outPath: string
  ): Promise<string> {
    const contentHash = crypto
      .createHash('md5')
      .update(svgString + size)
      .digest('hex')
      .substring(0, 8);

    // Update outPath to include hash
    const ext = path.extname(outPath);
    const baseName = path.basename(outPath, ext);
    const dir = path.dirname(outPath);
    const hashedOutPath = path.join(dir, `${baseName}_${contentHash}${ext}`);

    // check if the file already exists
    try {
      await fsp.access(hashedOutPath, fsConstants.R_OK);
      return hashedOutPath;
    } catch {
      // ignoring errors
    }

    // run on other thread
    const input = {
      type: ThumbnailSourceType.Photo,
      svgString,
      size: size,
      outPath: hashedOutPath,
      makeSquare: false,
      animate: false,
      useLanczos3: Config.Media.Photo.useLanczos3,
      quality: Config.Media.Photo.quality,
      smartSubsample: Config.Media.Photo.smartSubsample,
    } as SvgRendererInput;

    const outDir = path.dirname(hashedOutPath);

    await fsp.mkdir(outDir, {recursive: true});
    await this.taskQue.execute(input);
    return hashedOutPath;
  }

}

