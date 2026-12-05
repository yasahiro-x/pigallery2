import {Utils} from '../../../../common/Utils';
import {Config} from '../../../../common/config/public/Config';
import {MediaDTO} from '../../../../common/entities/MediaDTO';
import {ContentWrapperUtils} from '../../../../common/entities/ContentWrapper';

export class MediaIcon {
  protected static readonly ThumbnailMap =
    Config.Media.Photo.generateThumbnailMap();
  static readonly sortedThumbnailSizes =
    Config.Media.Photo.thumbnailSizes.sort((a, b): number => a - b);


  protected replacementSizeCache: number | boolean | null = false;

  constructor(public media: MediaDTO) {
  }

  getExtension(): string {
    return this.media.name.substr(this.media.name.lastIndexOf('.') + 1);
  }

  iconLoaded(): void {
    if (this.media.missingThumbnails) {
      this.media.missingThumbnails -=
        MediaIcon.ThumbnailMap[Config.Media.Photo.iconSize];
    }
  }

  isIconAvailable(): boolean {
    return (
      ((this.media.missingThumbnails ?? 0) &
        MediaIcon.ThumbnailMap[Config.Media.Photo.iconSize]) ===
      0
    );
  }


  isPhotoAvailable(renderWidth: number, renderHeight: number): boolean {
    const size = this.getMediaSize(renderWidth, renderHeight);
    return (
      ((this.media.missingThumbnails ?? 0) &
        MediaIcon.ThumbnailMap[size]) === 0
    );
  }

  getReadableRelativePath(): string {
    return Utils.concatUrls(
      this.media.directory.path,
      this.media.directory.name,
      this.media.name
    );
  }

  getRelativePath(): string {
    return (
      encodeURI(
        this.getReadableRelativePath()
      )
        // do not escape all urls with encodeURIComponent because that make the URL ugly and not needed
        // do not escape before concatUrls as that would make prevent optimizations
        // .replace(new RegExp('%', 'g'), '%25') // order important
        .replace(new RegExp('#', 'g'), '%23')
        .replace(new RegExp('\\$', 'g'), '%24')
        .replace(new RegExp('\\?', 'g'), '%3F')
    );
  }

  getIconPath(): string {
    return Config.Server.getApiUrl(
      '/gallery/content/',
      this.getRelativePath(),
      'icon'
    );
  }

  getOriginalMediaPath(): string {
    return Config.Server.getApiUrl(
      '/gallery/content/',
      this.getRelativePath()
    );
  }

  /**
   * The thumbnail size for a bounding box of the given CSS size.
   * The thumbnail sizes are in device pixels: a high-DPI screen needs devicePixelRatio times more (#1169).
   */
  getMediaSize(renderWidth: number, renderHeight: number): number {
    const longerEdge = Math.max(renderWidth, renderHeight) * (window.devicePixelRatio || 1);
    return Utils.findClosestinSorted(longerEdge, MediaIcon.sortedThumbnailSizes);
  }

  /**
   * @param renderWidth bonding box width
   * @param renderHeight bounding box height
   */
  getBestSizedMediaPath(renderWidth: number, renderHeight: number): string {
    return this.getSizedMediaPath(this.getMediaSize(renderWidth, renderHeight));
  }

  /**
   * The smallest preview size with at least as many pixels as the photo shows with when it's fitted into the box
   * (in CSS pixels), or null if none has that many. A preview size is the length of the photo's shorter side.
   */
  getCoveringMediaSize(boxWidth: number, boxHeight: number): number | null {
    const {width, height} = this.media.metadata.size;
    const dpr = window.devicePixelRatio || 1;
    // never more than the original has
    const scale = Math.min(1, boxWidth * dpr / width, boxHeight * dpr / height);
    const shown = Math.round(Math.min(width, height) * scale);
    return MediaIcon.sortedThumbnailSizes.find((size): boolean => size >= shown) ?? null;
  }

  getSizedMediaPath(size: number): string {
    return Config.Server.getApiUrl(
      '/gallery/content/',
      this.getRelativePath(),
      size.toString()
    );
  }

  getLargestThumbnailPath(): string {
    return this.getSizedMediaPath(MediaIcon.sortedThumbnailSizes[MediaIcon.sortedThumbnailSizes.length - 1]);
  }

  /**
   * Uses the converted video if the original is not available
   */
  getBestFitVideoPath(): string {
    return Utils.concatUrls(this.getOriginalMediaPath(), '/bestFit');
  }

  equals(other: MediaDTO | MediaIcon): boolean {
    // is gridphoto
    if (other instanceof MediaIcon) {
      return ContentWrapperUtils.equalsMedia(this.media, other.media);
    }

    // is media
    if (other.directory) {
      return ContentWrapperUtils.equalsMedia(this.media, other);
    }

    return false;
  }
}
