import sharp from 'sharp';
import {Metadata, Sharp, SharpOptions} from 'sharp';
import {Logger} from '../../Logger';
import {FFmpeg} from '../FFmpeg';
import {ExtensionDecorator} from '../extension/ExtensionDecorator';
import * as path from 'node:path';
import {promises as fsp} from 'node:fs';


sharp.cache(false);

/**
 * Writes to a temp file next to outPath, then renames it: an existing thumbnail counts as ready,
 * so a half-written one (another request meanwhile, a power cut) must never be at outPath.
 * The temp name keeps the extension: ffmpeg picks the format from it.
 */
const writeThenRename = async (outPath: string, write: (tempPath: string) => Promise<unknown>): Promise<void> => {
  const tempPath = outPath + '.part' + path.extname(outPath);
  try {
    await write(tempPath);
    await fsp.rename(tempPath, outPath);
  } catch (e) {
    await fsp.rm(tempPath, {force: true});
    throw e;
  }
};

export class PhotoWorker {
  private static videoRenderer: ((input: MediaRendererInput) => Promise<void>) | null = null;

  public static render(input: SvgRendererInput | MediaRendererInput): Promise<void> {
    if (input.type === ThumbnailSourceType.Photo) {
      return this.renderFromImage(input);
    }
    if (input.type === ThumbnailSourceType.Video) {
      return this.renderFromVideo(input as MediaRendererInput);
    }
    throw new Error('Unsupported media type to render thumbnail:' + String(input.type));
  }

  public static renderFromImage(input: SvgRendererInput | MediaRendererInput, dryRun = false): Promise<void> {
    return ImageRendererFactory.render(input, dryRun);
  }

  public static renderFromVideo(input: MediaRendererInput): Promise<void> {
    if (PhotoWorker.videoRenderer === null) {
      PhotoWorker.videoRenderer = VideoRendererFactory.build();
    }
    return PhotoWorker.videoRenderer(input);
  }
}

export enum ThumbnailSourceType {
  Photo = 1,
  Video = 2,
}

interface RendererInput {
  type: ThumbnailSourceType;
  size: number;
  makeSquare?: boolean;
  outPath?: string;
  quality: number;
  useLanczos3: boolean;
  cut?: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
}

export interface MediaRendererInput extends RendererInput {
  mediaPath: string;
  smartSubsample: boolean;
  sharpOptions: SharpOptions;
  animate: boolean; // animates the output. Used for Gifs
}

export interface SvgRendererInput extends RendererInput {
  svgString: string;
}

export class VideoRendererFactory {
  public static build(): (input: MediaRendererInput) => Promise<void> {
    return async (input: MediaRendererInput): Promise<void> => {
      Logger.silly('[FFmpeg] rendering thumbnail: ' + input.mediaPath);
      const data = await FFmpeg.probe(input.mediaPath);

      let width = null;
      let height = null;
      for (const stream of data.streams) {
        if (stream.width && stream.height && !isNaN(stream.width) && !isNaN(stream.height)) {
          width = stream.width;
          height = stream.height;
          break;
        }
      }
      if (!width || !height || isNaN(width) || isNaN(height)) {
        throw new Error(`[FFmpeg] Can not read video dimension. Found: ${width}x${height}`);
      }
      // 'N/A' for WebMs that browsers and screen recorders write without a duration: take the first frame then
      const duration = parseFloat(data.format.duration ?? '') || 0;

      let scale: string;
      if (input.makeSquare === false) {
        // keeps the aspect ratio with an even size, and does not upscale
        scale = width < height
          ? 'scale=w=' + Math.min(input.size, width) + ':h=trunc(ow/a/2)*2'
          : 'scale=w=trunc(oh*a/2)*2:h=' + Math.min(input.size, height);
      } else {
        scale = 'scale=w=' + input.size + ':h=' + input.size;
      }
      if (!input.outPath) {
        throw new Error('[FFmpeg] No output path for the video thumbnail: ' + input.mediaPath);
      }

      await writeThenRename(input.outPath, (tempPath) => FFmpeg.run([
        '-ss', '' + (10 / 100) * duration, // frame at 10%
        '-i', input.mediaPath,
        '-y',
        '-vf', scale,
        '-frames:v', '1',
        '-qscale:v', '50',
        tempPath
      ]));
    };
  }
}

export class ImageRendererFactory {

  @ExtensionDecorator(e => e.gallery.ImageRenderer.render)
  public static async render(input: MediaRendererInput | SvgRendererInput, dryRun = false): Promise<void> {

    let image: Sharp;
    if ((input as MediaRendererInput).mediaPath) {
      Logger.silly(
        '[SharpRenderer] rendering photo:' +
        (input as MediaRendererInput).mediaPath +
        ', size:' +
        input.size
      );
      image = sharp((input as MediaRendererInput).mediaPath, {
        failOnError: false,
        animated: (input as MediaRendererInput).animate, ...((input as MediaRendererInput).sharpOptions || {})
      });
    } else {
      const svg_buffer = Buffer.from((input as SvgRendererInput).svgString);
      image = sharp(svg_buffer, {density: 450});
    }
    image.rotate();
    const metadata: Metadata = await image.metadata();
    const kernel =
      input.useLanczos3 === true
        ? sharp.kernel.lanczos3
        : sharp.kernel.nearest;

    if (input.cut) {
      image.extract(input.cut);
    }
    if (input.makeSquare === false) {
      // WebP's largest side (AVIF's is 16384): very long images (e.g. comics) are fit to it instead of the size
      const maxSide = 16383;
      if (metadata.height > metadata.width) {
        image.resize(Math.min(input.size, metadata.width), maxSide, {
          kernel,
          fit: 'inside',
        });
      } else {
        image.resize(maxSide, Math.min(input.size, metadata.height), {
          kernel,
          fit: 'inside',
        });
      }
    } else {
      image.resize(input.size, input.size, {
        kernel,
        position: sharp.gravity.centre,
        fit: 'cover',
      });
    }
    let processedImg: sharp.Sharp;
    if ((input as MediaRendererInput).mediaPath && input.outPath?.endsWith('.avif')) {
      processedImg = image.avif({
        // AVIF's quality scale is lower: 50 looks like WebP 80, but below 55 it smears thin lines of drawings
        quality: Math.max(1, input.quality - 25),
        // 3: ~20% slower than 2 for sharper edges; 4 is 4x slower
        effort: 3,
        // full-resolution colour keeps coloured lines and flat colour edges of drawings sharp
        chromaSubsampling: (input as MediaRendererInput).smartSubsample ? '4:4:4' : '4:2:0'
      });
    } else if ((input as MediaRendererInput).mediaPath) {
      processedImg = image.webp({
        // sharp's default: 6 (the slowest) took much more CPU for files only a few percent smaller
        effort: 4,
        quality: input.quality,
        smartSubsample: (input as MediaRendererInput).smartSubsample
      });
    } else {
      if (!(input as SvgRendererInput).svgString) {
        throw new Error('Nothing to render: neither mediaPath nor svgString is set');
      }
      processedImg = image.png({effort: 6, quality: input.quality});
    }
    // do not save to file
    if (dryRun) {
      await processedImg.toFormat('webp').toBuffer();
      return;
    }
    if (!input.outPath) {
      throw new Error('No output path to render to');
    }
    await writeThenRename(input.outPath, (tempPath) => processedImg.toFile(tempPath));

  }
}
