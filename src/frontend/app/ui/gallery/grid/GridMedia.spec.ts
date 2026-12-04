import {GridMedia} from './GridMedia';
import {PhotoDTO} from '../../../../../common/entities/PhotoDTO';

describe('GridMedia', () => {

  describe('thumbnail size (#1169)', () => {
    const media = {
      name: 'IMG_003.jpg',
      directory: {name: 'photos', path: '/'},
      metadata: {size: {width: 300, height: 200}},
    } as PhotoDTO;

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should pick the thumbnail by the CSS size on a normal screen', () => {
      vi.spyOn(window, 'devicePixelRatio', 'get').mockReturnValue(1);
      // thumbnail sizes: 320, 540, 1080, 2160
      expect(new GridMedia(media, 300, 200, 0).getThumbnailSize()).toBe(320);
    });

    it('should pick a bigger thumbnail on a high-DPI screen, so it is sharp', () => {
      vi.spyOn(window, 'devicePixelRatio', 'get').mockReturnValue(3);
      // 300 CSS px are 900 device px
      expect(new GridMedia(media, 300, 200, 0).getThumbnailSize()).toBe(1080);
      expect(new GridMedia(media, 300, 200, 0).getThumbnailPath()).toMatch(/\/1080$/);
    });
  });

  describe('isLivePhoto', () => {
    it('should return true when liveVideoPath is set', () => {
      const media = {
        name: 'IMG_001.HEIC',
        directory: {name: 'photos', path: '/'},
        metadata: {size: {width: 100, height: 100}},
        liveVideoPath: 'photos/IMG_001_HEVC.MOV',
      } as any;
      const gm = new GridMedia(media, 100, 100, 0);
      expect(gm.isLivePhoto()).toBe(true);
    });

    it('should return false when liveVideoPath is not set', () => {
      const media = {
        name: 'IMG_002.HEIC',
        directory: {name: 'photos', path: '/'},
        metadata: {size: {width: 100, height: 100}},
      } as PhotoDTO;
      const gm = new GridMedia(media, 100, 100, 0);
      expect(gm.isLivePhoto()).toBe(false);
    });
  });

  describe('getLiveVideoPath', () => {
    it('should return null when no liveVideoPath', () => {
      const media = {
        name: 'IMG_002.HEIC',
        directory: {name: 'photos', path: '/'},
        metadata: {size: {width: 100, height: 100}},
      } as PhotoDTO;
      const gm = new GridMedia(media, 100, 100, 0);
      expect(gm.getLiveVideoPath()).toBeNull();
    });

    it('should build the correct video URL', () => {
      const media = {
        name: 'IMG_001.HEIC',
        directory: {name: 'photos', path: '/'},
        metadata: {size: {width: 100, height: 100}},
        liveVideoPath: 'photos/IMG_001_HEVC.MOV',
      } as any;
      const gm = new GridMedia(media, 100, 100, 0);
      const path = gm.getLiveVideoPath();
      expect(path).toContain('/gallery/content/');
      expect(path).toContain('photos/IMG_001_HEVC.MOV');
      expect(path).toContain('/bestFit');
    });

    it('should encode special characters in the path', () => {
      const media = {
        name: 'IMG 001.HEIC',
        directory: {name: 'photos', path: '/'},
        metadata: {size: {width: 100, height: 100}},
        liveVideoPath: 'photos/IMG #1$?.MOV',
      } as any;
      const gm = new GridMedia(media, 100, 100, 0);
      const path = gm.getLiveVideoPath();
      expect(path).not.toContain('#');
      expect(path).not.toContain('$');
      expect(path).not.toContain('?');
      expect(path).toContain('%23');
      expect(path).toContain('%24');
      expect(path).toContain('%3F');
    });
  });
});
