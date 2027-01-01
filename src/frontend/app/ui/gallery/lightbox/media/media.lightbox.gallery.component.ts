import {Component, ElementRef, OnDestroy, computed, effect, inject, input, linkedSignal, output, untracked, viewChild} from '@angular/core';
import {GridMedia} from '../../grid/GridMedia';
import {MediaDTOUtils} from '../../../../../../common/entities/MediaDTO';
import {DomSanitizer, SafeStyle} from '@angular/platform-browser';
import {Config} from '../../../../../../common/config/public/Config';
import {LightboxService} from '../lightbox.service';


@Component({
  selector: 'app-gallery-lightbox-media',
  styleUrl: './media.lightbox.gallery.component.css',
  templateUrl: './media.lightbox.gallery.component.html',
  imports: []
})
export class GalleryLightboxMediaComponent implements OnDestroy {
  elementRef = inject(ElementRef);
  lightboxService = inject(LightboxService);
  private sanitizer = inject(DomSanitizer);

  readonly gridMedia = input<GridMedia | null>(null);
  readonly nextGridMedia = input<GridMedia | null>(null);
  // preloaded once the current media is loaded: a batch starts when the one before it is done
  readonly preloadGridMedia = input<GridMedia[][]>([]);
  readonly loadMedia = input(false); // prevents loading media
  readonly windowAspect = input(1);
  readonly zoom = input(1);
  readonly drag = input({x: 0, y: 0});
  readonly videoSourceError = output();

  readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');
  readonly liveVideo = viewChild<ElementRef<HTMLVideoElement>>('liveVideo');
  readonly imageElement = viewChild<ElementRef<HTMLImageElement>>('image');

  // identifies the media; the state below starts over and the elements are re-created when it changes
  private readonly mediaKey = computed((): string | null => this.gridMedia()?.getRelativePath() ?? null);
  // One item while there is a media. The template tracks it by its key, so the elements of the previous media are
  // removed before the new media is shown: the old photo never shows in the place of the new one.
  readonly mediaItems = computed((): { key: string }[] => {
    const key = this.mediaKey();
    return key !== null ? [{key}] : [];
  });
  readonly isPhoto = computed((): boolean => !!this.gridMedia()?.isPhoto());
  readonly isVideo = computed((): boolean => !!this.gridMedia()?.isVideo());
  readonly isLivePhoto = computed((): boolean => !!this.gridMedia()?.isLivePhoto());
  readonly bestFitVideoPath = computed((): string | null => {
    const gridMedia = this.gridMedia();
    return gridMedia?.isVideo() ? gridMedia.getBestFitVideoPath() : null;
  });
  readonly liveVideoSrc = computed((): string | null => {
    const gridMedia = this.gridMedia();
    return gridMedia?.isLivePhoto() ? gridMedia.getLiveVideoPath() : null;
  });
  // the thumbnail the grid loaded, shown until the photo loads
  readonly thumbnailSrc = computed((): string | null => {
    const gridMedia = this.gridMedia();
    if (!gridMedia) {
      return null;
    }
    if (gridMedia.isThumbnailAvailable() === true) {
      return gridMedia.getThumbnailPath();
    }
    if (gridMedia.isReplacementThumbnailAvailable() === true) {
      return gridMedia.getReplacementThumbnailPath();
    }
    return null;
  });
  readonly imageSize = computed((): { width: string | null, height: string | null } => {
    const gridMedia = this.gridMedia();
    if (gridMedia && MediaDTOUtils.calcAspectRatio(gridMedia.media) < this.windowAspect()) {
      return {width: null, height: '100'};
    }
    return {width: '100', height: null};
  });
  readonly imageTransform = computed((): SafeStyle => {
    const zoom = this.zoom();
    const drag = this.drag();
    return this.sanitizer.bypassSecurityTrustStyle(
      'scale(' + zoom + ') translate(calc(' + -50 / zoom + '% + ' + drag.x / zoom + 'px), calc(' +
      -50 / zoom + '% + ' + drag.y / zoom + 'px))'
    );
  });

  private readonly mediaLoaded = linkedSignal({source: this.mediaKey, computation: (): boolean => false});
  private readonly renderedMediaLoaded = linkedSignal({source: this.mediaKey, computation: (): boolean => false});
  readonly liveVideoPlaying = linkedSignal({source: this.mediaKey, computation: (): boolean => false});
  private readonly liveVideoClickLocked = linkedSignal({source: this.mediaKey, computation: (): boolean => false});
  readonly paused = linkedSignal({source: this.mediaKey, computation: (): boolean => true});
  readonly muted = linkedSignal({source: this.mediaKey, computation: (): boolean => false});
  readonly videoVolume = linkedSignal({source: this.mediaKey, computation: (): number => 1});
  readonly videoProgress = linkedSignal({source: this.mediaKey, computation: (): number => 0});
  // the browser could not show the original (e.g. a HEIC or TIFF), so the largest thumbnail replaces it
  private readonly originalFailed = linkedSignal({source: this.mediaKey, computation: (): boolean => false});
  // the photo url: the best fitting preview once loading is allowed, the original on zoom
  private readonly photo = linkedSignal<{ key: string | null, gridMedia: GridMedia | null, load: boolean, zoomed: boolean, originalFailed: boolean }, { src: string | null, isBestFit: boolean | null }>({
    source: () => ({key: this.mediaKey(), gridMedia: this.gridMedia(), load: this.loadMedia(), zoomed: this.zoom() !== 1, originalFailed: this.originalFailed()}),
    computation: (source, previous) => {
      const prev = previous?.source.key === source.key ? previous.value : {src: null, isBestFit: null};
      const gridMedia = source.gridMedia;
      if (!gridMedia || !source.load || !gridMedia.isPhoto()) {
        return prev;
      }
      if (source.originalFailed) {
        return {src: gridMedia.getLargestThumbnailPath(), isBestFit: true};
      }
      if (!source.zoomed || Config.Gallery.Lightbox.loadFullImageOnZoom === false) {
        if (prev.src !== null) {
          return prev;
        }
        return this.fittingPhoto(gridMedia);
      }
      // on zoom load high res photo
      if (prev.isBestFit === true || prev.src === null) {
        return {src: gridMedia.getOriginalMediaPath(), isBestFit: false};
      }
      return prev;
    }
  });
  readonly photoSrc = computed((): string | null => this.photo().src);
  readonly showThumbnail = computed((): boolean => !!this.gridMedia() && !this.mediaLoaded() && this.thumbnailSrc() !== null);

  private liveVideoTouchActive = false;
  // the started preloads by their url
  private readonly preloads = new Map<string, HTMLImageElement>();

  constructor() {
    effect((): void => {
      this.mediaKey();
      untracked((): void => this.dropOldPreloads());
    });
  }

  ngOnDestroy(): void {
    this.dropPreloads(new Set());
  }

  public isRenderedMediaLoaded(): boolean {
    const gridMedia = this.gridMedia();
    if (!gridMedia) {
      return false;
    }
    if (gridMedia.isVideo()) {
      const video = this.video();
      return !!video && video.nativeElement.readyState >= 3; // HAVE_FUTURE_DATA
    }
    if (gridMedia.isPhoto()) {
      const imageElement = this.imageElement();
      return this.renderedMediaLoaded() || (!!imageElement && imageElement.nativeElement.complete);
    }
    return false;
  }

  public isNextMediaLoaded(): boolean {
    const nextGridMedia = this.nextGridMedia();
    if (!nextGridMedia || !nextGridMedia.isPhoto()) {
      return true;
    }
    // the next media can change after the current one loaded (e.g. loop switched on at the last photo)
    this.preloadPhotos();
    return this.preloads.get(this.fittingPhoto(nextGridMedia).src)?.complete ?? false;
  }

  public setVideoProgress(value: number): void {
    const video = this.video();
    if (!video || value === null || typeof value === 'undefined') {
      return;
    }
    video.nativeElement.currentTime = video.nativeElement.duration * (value / 100);
    if (video.nativeElement.paused) {
      video.nativeElement.play().catch(console.error);
    }
  }

  public setVideoVolume(value: number): void {
    const video = this.video();
    if (!video) {
      return;
    }
    video.nativeElement.muted = false;
    video.nativeElement.volume = value;
  }

  public mute(): void {
    const video = this.video();
    if (!video) {
      return;
    }

    video.nativeElement.muted = !video.nativeElement.muted;
  }

  public playPause(): void {
    const video = this.video();
    if (!video) {
      return;
    }
    if (video.nativeElement.paused) {
      video.nativeElement.play().catch(console.error);
    } else {
      video.nativeElement.pause();
    }
  }

  // play, pause, volumechange
  public onVideoStateChange(): void {
    const video = this.video()?.nativeElement;
    if (!video) {
      return;
    }
    this.paused.set(video.paused);
    this.muted.set(video.muted);
    this.videoVolume.set(video.volume);
  }

  public onVideoProgress(): void {
    const video = this.video()?.nativeElement;
    if (!video) {
      return;
    }
    this.videoProgress.set((100 / video.duration) * video.currentTime);
  }

  public startLiveVideo(): void {
    const liveVideo = this.liveVideo();
    if (!liveVideo || this.liveVideoClickLocked()) {
      return;
    }
    this.liveVideoPlaying.set(true);
    liveVideo.nativeElement.currentTime = 0;
    liveVideo.nativeElement.play().catch(console.error);
  }

  public startLiveVideoTouch(): void {
    this.liveVideoTouchActive = true;
    this.startLiveVideo();
  }

  public stopLiveVideo(): void {
    const liveVideo = this.liveVideo();
    if (!liveVideo || this.liveVideoClickLocked()) {
      return;
    }
    this.liveVideoPlaying.set(false);
    liveVideo.nativeElement.pause();
  }

  public toggleLiveVideo(): void {
    // Suppress the synthetic click fired after a touch sequence
    if (this.liveVideoTouchActive) {
      this.liveVideoTouchActive = false;
      return;
    }
    const liveVideo = this.liveVideo();
    if (!liveVideo) {
      return;
    }
    if (this.liveVideoClickLocked()) {
      this.liveVideoClickLocked.set(false);
      this.liveVideoPlaying.set(false);
      liveVideo.nativeElement.pause();
    } else {
      this.liveVideoClickLocked.set(true);
      this.liveVideoPlaying.set(true);
      liveVideo.nativeElement.currentTime = 0;
      liveVideo.nativeElement.play().catch(console.error);
    }
  }

  onImageError(): void {
    // TODO:handle error
    this.renderedMediaLoaded.set(true);
    console.error(
      'Error: cannot load media for lightbox url: ' + this.photoSrc()
    );
    this.preloadPhotos();
  }

  onPhotoError(): void {
    if (this.photo().isBestFit === false && !this.originalFailed()) {
      this.originalFailed.set(true);
      return;
    }
    this.onImageError();
  }

  onImageLoad(): void {
    this.renderedMediaLoaded.set(true);
    this.mediaLoaded.set(true);
    this.preloadPhotos();
  }

  onSourceError(): void {
    this.mediaLoaded.set(false);
    this.videoSourceError.emit();
  }

  /**
   * Preloads the photos around the current one, to show them faster on navigation.
   * Called after the current photo is loaded, and again whenever a preload finishes.
   */
  private preloadPhotos(): void {
    if (!this.loadMedia()) {
      return;
    }
    for (const batch of this.preloadGridMedia()) {
      // Videos do not support preloading
      const images = batch.filter((m): boolean => m.isPhoto()).map((m): HTMLImageElement => this.preloadPhoto(this.fittingPhoto(m).src));
      if (images.some((image): boolean => !image.complete)) {
        return;
      }
    }
  }

  private preloadPhoto(src: string): HTMLImageElement {
    let image = this.preloads.get(src);
    if (!image) {
      image = new Image();
      image.fetchPriority = 'low';
      image.onload = (): void => this.preloadPhotos();
      image.onerror = (): void => {
        console.error('Cant preload:' + src);
        this.preloadPhotos();
      };
      image.src = src;
      this.preloads.set(src, image);
    }
    return image;
  }

  /**
   * The media changed: its own preload goes on. The others must not slow it down, so they only stay if it is already loaded.
   */
  private dropOldPreloads(): void {
    const src = this.photoSrc();
    const keep = new Set(src === null ? [] : [src]);
    if (src !== null && this.preloads.get(src)?.complete) {
      this.preloadGridMedia().flat().forEach((m): Set<string> => keep.add(this.fittingPhoto(m).src));
    }
    this.dropPreloads(keep);
  }

  private dropPreloads(keep: Set<string>): void {
    for (const [src, image] of this.preloads) {
      if (!keep.has(src)) {
        image.onload = image.onerror = null;
        image.removeAttribute('src'); // aborts the request
        this.preloads.delete(src);
      }
    }
  }

  /**
   * The smallest preview that is at least as sharp as the screen shows the photo;
   * the original if no preview is (or the largest preview, if loadFullImageIfPreviewTooSmall is off).
   */
  private fittingPhoto(gridMedia: GridMedia): { src: string, isBestFit: boolean } {
    const size = gridMedia.getCoveringMediaSize(window.innerWidth, window.innerHeight);
    if (size !== null) {
      return {src: gridMedia.getSizedMediaPath(size), isBestFit: true};
    }
    if (!Config.Gallery.Lightbox.loadFullImageIfPreviewTooSmall) {
      return {src: gridMedia.getLargestThumbnailPath(), isBestFit: true};
    }
    return {src: gridMedia.getOriginalMediaPath(), isBestFit: false};
  }
}
