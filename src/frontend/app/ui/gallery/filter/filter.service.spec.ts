import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { FilterService } from './filter.service';
import { PhotoDTO, PhotoMetadata } from '../../../../../common/entities/PhotoDTO';
import { ContentLoaderService, DirectoryContent } from '../contentLoader.service';

describe('FilterService', () => {
  let service: FilterService;
  let originalContent: ReturnType<typeof signal<DirectoryContent | null>>;

  const getKeywordsFilter = () => service.filteredContent().filters.selectedFilters
    .find(f => f.filter.name === $localize`Keywords`)!;

  beforeEach(() => {
    originalContent = signal<DirectoryContent | null>(null);
    TestBed.configureTestingModule({
      providers: [
        FilterService,
        {provide: ContentLoaderService, useValue: {originalContent}}
      ]
    });
    service = TestBed.inject(FilterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Keyword filtering', () => {
    it('should keep photos that contain the selected keyword even if the photo has more keywords', () => {
      // Create test photos with various keyword combinations
      const testPhotos: PhotoDTO[] = [
        createPhotoWithKeywords(['John']),
        createPhotoWithKeywords(['Kate']),
        createPhotoWithKeywords(['John', 'Kate']),
        createPhotoWithKeywords(['Kate', 'John']), // Same as above but different order
        createPhotoWithKeywords(['Kate', 'Bob']),
        createPhotoWithKeywords(['Bob']),
        createPhotoWithKeywords([]),
      ];

      originalContent.set({
        directories: [],
        media: testPhotos,
        metaFile: []
      });

      // Make filters visible; filtering populates the options
      service.setShowingFilters(true);

      // Get the keywords filter and verify initial state
      const activeKeywordsFilter = getKeywordsFilter();
      expect(activeKeywordsFilter).toBeTruthy();
      expect(activeKeywordsFilter.options.length).toBe(3); // John, Kate, Bob

      // Initially all options are selected, set all to unselected first
      activeKeywordsFilter.options.forEach(opt => opt.selected = false);
      service.onFilterChange();

      // Now set only Kate as selected
      activeKeywordsFilter.options.forEach(opt => {
        if (opt.name === 'Kate') {
          opt.selected = true;
        }
      });

      // Trigger filter change to apply the selection
      service.onFilterChange();

      // Should keep all photos containing Kate (3 photos: Kate alone, Kate+John, John+Kate, Kate+Bob)
      const result = service.filteredContent().content!;
      expect(result.media.length).toBe(4);
      expect(result.media.every(photo =>
        (photo.metadata as PhotoMetadata).keywords?.includes('Kate')
      )).toBe(true);
      expect(service.filteredContent().filters.areFiltersActive).toBe(true);
    });

    it('should reset the selected options for new content', () => {
      originalContent.set({directories: [], media: [createPhotoWithKeywords(['Kovács Éva']), createPhotoWithKeywords(['Bob'])], metaFile: []});
      service.setShowingFilters(true);
      getKeywordsFilter().options.find(opt => opt.name === 'Bob')!.selected = false;
      service.onFilterChange();
      expect(service.filteredContent().content!.media.length).toBe(1);

      originalContent.set({directories: [], media: [createPhotoWithKeywords(['Bob']), createPhotoWithKeywords(['Bob'])], metaFile: []});

      expect(service.filteredContent().content!.media.length).toBe(2);
      expect(getKeywordsFilter().options.map(opt => [opt.name, opt.selected])).toEqual([['Bob', true]]);
      // the filter panel stays open
      expect(service.filteredContent().filters.filtersVisible).toBe(true);
    });
  });
});

function createPhotoWithKeywords(keywords: string[]): PhotoDTO {
  return {
    id: Math.random(),
    name: `photo_${keywords.join('_')}.jpg`,
    directory: { path: '/test', name: 'test' },
    metadata: {
      keywords,
      size: { width: 100, height: 100 },
      creationDate: Date.now(),
      fileSize: 1000,
      title: undefined,
      caption: undefined,
      cameraData: {
        ISO: undefined,
        model: undefined,
        make: undefined,
        fStop: undefined,
        exposure: undefined,
        focalLength: undefined,
        lens: undefined
      },
      positionData: {
        GPSData: undefined,
        country: undefined,
        state: undefined,
        city: undefined
      }
    }
  } as PhotoDTO;
}
