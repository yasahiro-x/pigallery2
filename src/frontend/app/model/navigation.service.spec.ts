import {NavigationLinkTypes} from '../../../common/config/Enums';
import {TestBed} from '@angular/core/testing';
import {DefaultUrlSerializer, Router} from '@angular/router';
import {NavigationService} from './navigation.service';
import {Config} from '../../../common/config/public/Config';
import {NavigationLinkConfig} from '../../../common/config/public/ClientConfig';
import {SearchQueryTypes, TextSearch} from '../../../common/entities/SearchQueryDTO';
import {SearchQueryUtils} from '../../../common/SearchQueryUtils';

describe('NavigationService', () => {

  const setUp = (url = '/') => {
    const serializer = new DefaultUrlSerializer();
    const router = {
      navigate: vi.fn(), navigateByUrl: vi.fn(), isActive: vi.fn(), url,
      parseUrl: (u: string) => serializer.parse(u)
    };
    router.navigate.mockReturnValue(Promise.resolve(true));
    router.navigateByUrl.mockReturnValue(Promise.resolve(true));
    TestBed.configureTestingModule({
      providers: [
        {provide: Router, useValue: router},
      ]
    });
    const service = TestBed.inject(NavigationService);
    return {router, service};
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('toLogin', () => {
    it('should navigate to login', async () => {
      const {router, service} = setUp();
      await service.toLogin();
      expect(router.navigate).toHaveBeenCalledWith(['login']);
    });

    // #1306: the login takes the user back to where the session ended
    it('should keep the url to return to after the login', async () => {
      const {router, service} = setUp();
      await service.toLogin('/gallery/%C3%81rv%C3%ADzt%C5%B1r%C5%91?p=IMG_8943.jpg');
      expect(router.navigate).toHaveBeenCalledWith(['login'], {queryParams: {returnUrl: '/gallery/%C3%81rv%C3%ADzt%C5%B1r%C5%91?p=IMG_8943.jpg'}});
    });

    it('should not return to the login page itself', async () => {
      const {router, service} = setUp();
      await service.toLogin('/login?returnUrl=%2Fgallery');
      expect(router.navigate).toHaveBeenCalledWith(['login']);
    });
  });

  describe('toAfterLogin (#1306)', () => {
    const loginUrl = (returnUrl: string): string => '/login?returnUrl=' + encodeURIComponent(returnUrl);

    it('should open the url the login page was opened for, with accents and the lightbox', async () => {
      const target = '/gallery/' + encodeURIComponent('Árvíztűrő tükörfúrógép') + '?p=IMG_8943.jpg';
      const {router, service} = setUp(loginUrl(target));
      await service.toAfterLogin();
      expect(router.navigateByUrl).toHaveBeenCalledWith(target);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should open the default page without a url to return to', async () => {
      const {router, service} = setUp('/login');
      await service.toAfterLogin();
      expect(router.navigateByUrl).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['gallery', '']);
    });

    // only a path of this app: never another site
    for (const returnUrl of ['https://example.com/', '//example.com/gallery', '/\\example.com', 'gallery', '/', '/?p=x', '/login']) {
      it('should ignore ' + returnUrl, async () => {
        const {router, service} = setUp(loginUrl(returnUrl));
        await service.toAfterLogin();
        expect(router.navigateByUrl).not.toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith(['gallery', '']);
      });
    }
  });

  describe('toDefault', () => {
    let originalLinks: NavigationLinkConfig[];
    beforeEach(() => {
      originalLinks = Config.Gallery.NavBar.links;
    });
    afterEach(() => {
      Config.Gallery.NavBar.links = originalLinks;
    });

    it('should navigate to the url friendly search of the first link', async () => {
      const searchQuery = {type: SearchQueryTypes.any_text, value: 'cat'} as TextSearch;
      Config.Gallery.NavBar.links = [new NavigationLinkConfig(NavigationLinkTypes.search, 'Cats', searchQuery)];
      const {router, service} = setUp();
      await service.toDefault();
      expect(router.navigate).toHaveBeenCalledWith(['search', SearchQueryUtils.urlify(searchQuery)]);
    });

    it('should fall back to the gallery for a search link without a query (#1176)', async () => {
      Config.Gallery.NavBar.links = [new NavigationLinkConfig(NavigationLinkTypes.search)];
      const {router, service} = setUp();
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      await service.toDefault();
      expect(router.navigate).toHaveBeenCalledExactlyOnceWith(['gallery', '']);
      expect(console.error).toHaveBeenCalledWith('First navbar link is a search without a query, falling back to the gallery.');
    });
  });
});
