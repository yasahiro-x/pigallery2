import { Component, OnDestroy, OnInit, computed, inject, linkedSignal, signal, viewChild } from '@angular/core';
import {AuthenticationService} from '../../model/network/authentication.service';
import {ActivatedRoute, Params} from '@angular/router';
import {ContentService} from './content.service';
import {GalleryGridComponent} from './grid/grid.gallery.component';
import {Config} from '../../../../common/config/public/Config';
import {NavigationService} from '../../model/navigation.service';
import {UserRoles} from '../../../../common/entities/UserDTO';
import {Subscription} from 'rxjs';
import {PageHelper} from '../../model/page.helper';
import {PhotoDTO} from '../../../../common/entities/PhotoDTO';
import {QueryParams} from '../../../../common/QueryParams';
import {GallerySortingService, GroupedDirectoryContent} from './navigator/sorting.service';
import {FilterService} from './filter/filter.service';
import {PiTitleService} from '../../model/pi-title.service';
import {filterGPXFiles, GPXFilesFilterPipe} from '../../pipes/GPXFilesFilterPipe';
import {filterMDFiles} from '../../pipes/MDFilesFilterPipe';
import {ContentLoaderService} from './contentLoader.service';
import {GalleryLightboxComponent} from './lightbox/lightbox.gallery.component';
import {FrameComponent} from '../frame/frame.component';

import {RandomQueryBuilderGalleryComponent} from './random-query-builder/random-query-builder.gallery.component';
import {PhotoFrameBuilderGalleryComponent} from './photo-frame-builder/photo-frame-builder.gallery.component';
import {GalleryNavigatorComponent} from './navigator/navigator.gallery.component';
import {DirectoriesComponent} from './directories/directories.component';
import {GalleryBlogComponent} from './blog/blog.gallery.component';
import {GalleryMapComponent} from './map/map.gallery.component';
import {ReloadAfterUpgradeComponent} from '../../model/lazy-loading';
import {PhotoFilterPipe} from '../../pipes/PhotoFilterPipe';
import {ContentWrapperWithError} from '../../../../common/entities/ContentWrapper';
import {SearchQueryUtils} from '../../../../common/SearchQueryUtils';
import {UploaderService} from './uploader/uploader.service';
import {GalleryService} from './gallery.service';
import {UploaderComponent} from './uploader/uploader.gallery.component';
import {NgIconComponent} from '@ng-icons/core';
import {SpinnerComponent} from '../utils/spinner/spinner.component';
import {LightboxService} from './lightbox/lightbox.service';
import {EmptyStateComponent} from '../utils/empty-state/empty-state.component';
import {SearchQueryParserService} from './search/search-query-parser.service';

@Component({
  selector: 'app-gallery',
  host: {
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)'
  },
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.css',
  imports: [
    GalleryLightboxComponent,
    FrameComponent,
    RandomQueryBuilderGalleryComponent,
    PhotoFrameBuilderGalleryComponent,
    GalleryNavigatorComponent,
    DirectoriesComponent,
    GalleryBlogComponent,
    GalleryMapComponent,
    ReloadAfterUpgradeComponent,
    GalleryGridComponent,
    GPXFilesFilterPipe,
    PhotoFilterPipe,
    UploaderComponent,
    EmptyStateComponent,
    NgIconComponent,
    SpinnerComponent
]
})
export class GalleryComponent implements OnInit, OnDestroy {
  contentLoader = inject(ContentLoaderService);
  contentService = inject(ContentService);
  galleryService = inject(GalleryService);
  private authService = inject(AuthenticationService);
  private route = inject(ActivatedRoute);
  private navigation = inject(NavigationService);
  private filterService = inject(FilterService);
  private sortingService = inject(GallerySortingService);
  private piTitleService = inject(PiTitleService);
  uploaderService = inject(UploaderService);
  private searchQueryParser = inject(SearchQueryParserService);
  private lightboxService = inject(LightboxService);

  readonly grid = viewChild(GalleryGridComponent);

  public readonly showSearchBar = signal(false);
  public readonly showRandomPhotoBuilder = signal(false);
  public blogOpen = Config.Gallery.TopBlogStartsOpen;

  config = Config;
  public readonly mapEnabled: boolean;
  // keeps showing the previous content while the next one loads
  public readonly directoryContent = linkedSignal<GroupedDirectoryContent | null, GroupedDirectoryContent | null | undefined>({
    source: this.contentService.sortedFilteredContent,
    computation: (content, previous) => content ?? previous?.value
  });
  public readonly isPhotoWithLocation = computed((): boolean =>
    !!this.directoryContent()?.mediaGroups.some((mediaGroup) =>
      mediaGroup.media.some((m: PhotoDTO) => !!m.metadata?.positionData?.GPSData?.longitude)
    )
  );
  // a loaded folder or search result without anything in it (the filters are not taken into account)
  public readonly emptyState = computed((): { icon: string, message: string, hint?: string, upload?: boolean } | null => {
    const content = this.contentLoader.content();
    if (content.error) {
      return null;
    }
    const isEmpty = (c: { directories?: unknown[], media?: unknown[] }): boolean =>
      !c.directories?.length && !c.media?.length;
    if (content.searchResult && isEmpty(content.searchResult)) {
      const query = this.searchQueryParser.stringify(content.searchResult.searchQuery);
      return {
        icon: 'ionSearchOutline',
        message: $localize`Search for "${query}:QUERY:" matched nothing.`,
        hint: $localize`Check the spelling or try fewer words.`
      };
    }
    // *.pg2conf files (e.g. the .uploader.pg2conf that allows uploading) are not shown, so they do not count as content
    const shownMetaFiles = content.directory?.metaFile?.filter((m) => !m.name.toLowerCase().endsWith('.pg2conf'));
    if (content.directory && content.directory.isPartial !== true && isEmpty(content.directory) && !shownMetaFiles?.length) {
      if (this.uploaderService.canUpload()) {
        return {
          icon: 'ionFolderOpenOutline',
          message: $localize`This folder is empty.`,
          hint: $localize`Upload some photos: drop them here or use the button below.`,
          upload: true
        };
      }
      return {icon: 'ionFolderOpenOutline', message: $localize`This folder is empty.`};
    }
    return null;
  });
  // a photo frame (a playing slideshow) with nothing to show (#1313)
  public readonly isEmptyFrame = computed((): boolean => this.lightboxService.playback() && this.emptyState() !== null);
  public isUploadOver = false;
  private routeSubscription: Subscription | null = null;

  constructor() {
    this.mapEnabled = Config.Map.enabled;
    PageHelper.showScrollY('gallery');
  }

  get ContentWrapper(): ContentWrapperWithError {
    return this.contentLoader.content();
  }

  get ShowMarkDown(): boolean {
    const metaFile = this.directoryContent()?.metaFile;
    return this.config.MetaFile.markdown && !!metaFile && (filterMDFiles(metaFile)?.length ?? 0) > 0;
  }

  get ShowMap(): boolean {
    return (this.isPhotoWithLocation() || filterGPXFiles(this.directoryContent()?.metaFile).length > 0) && this.mapEnabled;
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }

  async ngOnInit(): Promise<boolean | undefined> {
    if (!this.authService.isAuthenticated()) {
      return this.navigation.toLogin();
    }
    this.showSearchBar.set(this.authService.canSearch());
    this.showRandomPhotoBuilder.set(
      Config.RandomPhoto.enabled &&
      this.authService.isAuthorized(UserRoles.User));
    this.routeSubscription = this.route.params.subscribe(this.onRoute);
    return undefined;
  }

  retry(): void {
    this.contentLoader.reloadCurrentContent().catch(console.error);
  }

  onDragOver(event: DragEvent): void {
    if (this.uploaderService.canUpload()) {
      event.preventDefault();
      event.stopPropagation();
      this.isUploadOver = true;
    }
  }

  onDragLeave(event: DragEvent): void {
    if (this.uploaderService.canUpload()) {
      event.preventDefault();
      event.stopPropagation();
      this.isUploadOver = false;
    }
  }

  onDrop(event: DragEvent): void {
    if (this.uploaderService.canUpload()) {
      event.preventDefault();
      event.stopPropagation();
      this.isUploadOver = false;
      const files = event.dataTransfer?.files;
      if (files && files.length > 0) {
        this.uploaderService.uploadFiles(files);
      }
    }
  }

  private onRoute = (params: Params): void => {
    const searchQuery = SearchQueryUtils.parseURLifiedQuery(params[QueryParams.gallery.search.query]);
    if (searchQuery && !SearchQueryUtils.isKnownQuery(searchQuery)) {
      this.contentLoader.showBrokenSearchLink();
      return;
    }
    if (searchQuery) {
      this.contentLoader.search(searchQuery).catch(console.error);
      this.piTitleService.setSearchTitle(searchQuery);
      return;
    }

    let directoryName = params[QueryParams.gallery.directory];
    directoryName = directoryName || '';

    this.piTitleService.setDirectoryTitle(directoryName);
    this.contentLoader.loadDirectory(directoryName);
  };

}
