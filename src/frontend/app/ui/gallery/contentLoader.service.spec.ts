import {TestBed} from '@angular/core/testing';
import {Router} from '@angular/router';
import {signal} from '@angular/core';
import {ContentLoaderService} from './contentLoader.service';
import {NetworkService} from '../../model/network/network.service';
import {GalleryCacheService} from './cache.gallery.service';
import {GalleryService} from './gallery.service';
import {ErrorCodes} from '../../../../common/entities/Error';
import {ToastService} from '../toast/toast.service';
import {SearchQueryDTO, SearchQueryTypes} from '../../../../common/entities/SearchQueryDTO';

class MockNetworkService {
  getJson = vi.fn().mockRejectedValue({code: ErrorCodes.DIRECTORY_NOT_FOUND});
}

describe('ContentLoaderService', () => {
  let service: ContentLoaderService;
  let router: {navigate: ReturnType<typeof vi.fn>};
  let toast: {open: ReturnType<typeof vi.fn>};

  beforeEach(() => {
    router = {navigate: vi.fn().mockResolvedValue(true)};
    toast = {open: vi.fn()};
    TestBed.configureTestingModule({
      providers: [
        ContentLoaderService,
        {provide: NetworkService, useClass: MockNetworkService},
        {provide: GalleryCacheService, useValue: {
          getDirectory: (): null => null, setDirectory: (): void => undefined,
          getSearch: (): null => null, setSearch: (): void => undefined
        }},
        {provide: GalleryService, useValue: {autoPollIntervalS: signal(0)}},
        {provide: Router, useValue: router},
        {provide: ToastService, useValue: toast},
      ]
    });
    service = TestBed.inject(ContentLoaderService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should open Home when the folder is not found', async () => {
    await service.loadDirectory('timestamps');

    expect(router.navigate).toHaveBeenCalledWith(['/gallery', '']);
  });

  // #1308: the user is told why the gallery shows another folder
  it('should tell with a warning toast that the folder was not found', async () => {
    await service.loadDirectory('Árvíztűrő tükörfúrógép');

    expect(toast.open).toHaveBeenCalledWith(expect.objectContaining({
      type: 'warning', text: 'Folder "Árvíztűrő tükörfúrógép" not found. Showing Home.'
    }));
  });

  // #1305: never an endless spinner
  it('should show an error that can be retried when the folder load fails', async () => {
    const network = TestBed.inject(NetworkService) as unknown as MockNetworkService;
    network.getJson.mockRejectedValueOnce(new Error('Failed to fetch'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await service.loadDirectory('timestamps');

    expect(service.content().error).toContain('Failed to fetch');
    expect(service.canRetry()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();

    network.getJson.mockResolvedValueOnce({directory: {name: 'timestamps', path: './', media: [], directories: []}});
    await service.reloadCurrentContent();
    expect(service.content().error).toBeUndefined();
    expect(service.content().directory?.name).toBe('timestamps');
  });

  // e.g. the polling of a photo frame while the server is unreachable: keep showing the photos, retry quietly
  it('should keep the shown folder when reloading it fails', async () => {
    const network = TestBed.inject(NetworkService) as unknown as MockNetworkService;
    network.getJson.mockResolvedValueOnce({directory: {name: 'timestamps', path: './', media: [], directories: []}});
    await service.loadDirectory('timestamps');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    network.getJson.mockRejectedValueOnce(new Error('Failed to fetch'));

    await service.reloadCurrentContent();

    expect(service.content().error).toBeUndefined();
    expect(service.content().directory?.name).toBe('timestamps');
  });

  // #1309: loading it again would not help
  it('should not offer a retry for a broken search link', () => {
    service.showBrokenSearchLink();
    expect(service.content().error).toBe('This search link is broken');
    expect(service.canRetry()).toBe(false);
  });

  it('should tell why a too large search failed', async () => {
    const network = TestBed.inject(NetworkService) as unknown as MockNetworkService;
    network.getJson.mockRejectedValueOnce({code: ErrorCodes.SEARCH_QUERY_TOO_LARGE, message: 'too large'});

    await service.search({type: SearchQueryTypes.SOME_OF, min: 4, list: []} as SearchQueryDTO);

    expect(service.content().error).toBe('This search is too large for the database. ' +
      'Use fewer items or a lower minimum in its "some of" parts.');
  });
});
