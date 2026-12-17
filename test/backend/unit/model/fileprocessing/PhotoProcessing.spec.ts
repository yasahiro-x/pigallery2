import {expect} from 'chai';
import {Config} from '../../../../../src/common/config/private/Config';
import {ProjectPath} from '../../../../../src/backend/ProjectPath';
import * as path from 'node:path';
import * as fs from 'node:fs';
import * as os from 'node:os';
import sharp from 'sharp';
import {MediaRendererInput, PhotoWorker, ThumbnailSourceType} from '../../../../../src/backend/model/fileaccess/PhotoWorker';
import {PhotoProcessing} from '../../../../../src/backend/model/fileaccess/fileprocessing/PhotoProcessing';
import {TestHelper} from '../../../../TestHelper';


describe('PhotoProcessing', () => {
  before(TestHelper.resetConfig);

  it('should generate converted gif file path', async () => {

    TestHelper.resetConfig();
    Config.Media.Photo.thumbnailSizes = [];
    ProjectPath.ImageFolder = path.join(__dirname, './../../../assets');
    const gifPath = path.join(ProjectPath.ImageFolder, 'earth.gif');


    for (const thSize of Config.Media.Photo.thumbnailSizes) {
      Config.Media.Photo.animateGif = true;

      expect(await PhotoProcessing
        .isValidConvertedPath(PhotoProcessing.generateConvertedPath(gifPath, thSize)))
        .to.be.true;

      Config.Media.Photo.animateGif = false;
      expect(await PhotoProcessing
        .isValidConvertedPath(PhotoProcessing.generateConvertedPath(gifPath, thSize)))
        .to.be.true;
    }

  });


  it('should generate converted thumbnail path', async () => {

    TestHelper.resetConfig();
    Config.Media.Photo.thumbnailSizes = [10, 20];
    ProjectPath.ImageFolder = path.join(__dirname, './../../../assets');
    const photoPath = path.join(ProjectPath.ImageFolder, 'test_png.png');

    for (const thSize of Config.Media.Photo.thumbnailSizes) {
      expect(await PhotoProcessing
        .isValidConvertedPath(PhotoProcessing.generateConvertedPath(photoPath, thSize)))
        .to.be.true;


      expect(await PhotoProcessing
        .isValidConvertedPath(PhotoProcessing.generateConvertedPath(photoPath + 'noPath', thSize)))
        .to.be.false;
    }


    expect(await PhotoProcessing
      .isValidConvertedPath(PhotoProcessing.generateConvertedPath(photoPath, 30)))
      .to.be.false;

  });

  describe('AVIF thumbnails', () => {
    afterEach(() => {
      PhotoProcessing.avifThumbnails = false;
    });

    it('should make photo thumbnails AVIF and keep videos and animated gifs WebP', async () => {
      TestHelper.resetConfig();
      Config.Media.Photo.thumbnailSizes = [320, 1080, 1600];
      Config.Media.Photo.animateGif = true;
      PhotoProcessing.avifThumbnails = true;
      ProjectPath.ImageFolder = path.join(__dirname, './../../../assets');
      const photoPath = path.join(ProjectPath.ImageFolder, 'test_png.png');
      const gifPath = path.join(ProjectPath.ImageFolder, 'earth.gif');

      expect(path.extname(PhotoProcessing.generateConvertedPath(photoPath, 320))).to.equal('.avif');
      expect(path.extname(PhotoProcessing.generateConvertedPath(photoPath, 1080))).to.equal('.avif');
      expect(path.extname(PhotoProcessing.generateConvertedPath(photoPath, 1600))).to.equal('.avif');
      expect(path.extname(PhotoProcessing.generateConvertedPath(gifPath, 1600))).to.equal('.webp');
      expect(path.extname(PhotoProcessing.generateConvertedPath('video.mp4', 1080))).to.equal('.webp');

      for (const size of Config.Media.Photo.thumbnailSizes) {
        expect(await PhotoProcessing.isValidConvertedPath(PhotoProcessing.generateConvertedPath(photoPath, size))).to.be.true;
      }
      // a WebP thumbnail made before the switch is stale, so the cleaning job removes it
      const oldWebP = PhotoProcessing.generateConvertedPath(photoPath, 1080).replace(/\.avif$/, '.webp');
      expect(await PhotoProcessing.isValidConvertedPath(oldWebP)).to.be.false;

      PhotoProcessing.avifThumbnails = false;
      expect(path.extname(PhotoProcessing.generateConvertedPath(photoPath, 1080))).to.equal('.webp');
    });

    it('should render an AVIF thumbnail', async () => {
      const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'avif-thumbnail-'));
      try {
        const outPath = path.join(outDir, 'preview ű.avif');
        await PhotoWorker.render({
          type: ThumbnailSourceType.Photo,
          mediaPath: path.join(__dirname, './../../../assets/test_png.png'),
          size: 1080,
          outPath,
          makeSquare: false,
          useLanczos3: true,
          quality: 80,
          smartSubsample: true,
          sharpOptions: {},
          animate: false
        } as MediaRendererInput);
        expect((await sharp(outPath).metadata()).compression).to.equal('av1');
      } finally {
        fs.rmSync(outDir, {recursive: true, force: true});
      }
    });
  });

  it('should make a still thumbnail of the first frame of an animated WebP', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'animated-webp-'));
    try {
      ProjectPath.ImageFolder = path.join(dir, 'images');
      ProjectPath.TranscodedFolder = path.join(dir, 'transcoded');
      fs.mkdirSync(ProjectPath.ImageFolder);
      const webpPath = path.join(ProjectPath.ImageFolder, 'animated.webp');
      const frame = (r: number) => sharp({create: {width: 60, height: 40, channels: 3, background: {r, g: 0, b: 0}}}).png().toBuffer();
      await sharp(await Promise.all([frame(0), frame(128), frame(255)]), {join: {animated: true}}).webp().toFile(webpPath);
      Config.Media.Photo.animateGif = true;
      PhotoProcessing.avifThumbnails = true;
      PhotoProcessing.init();

      const outPath = await PhotoProcessing.generateThumbnail(webpPath, 240, ThumbnailSourceType.Photo, false);

      const {width, height, pages} = await sharp(outPath).metadata();
      expect([width, height, pages ?? 1]).to.deep.equal([60, 40, 1]);
    } finally {
      PhotoProcessing.avifThumbnails = false;
      ProjectPath.reset();
      fs.rmSync(dir, {recursive: true, force: true});
    }
  });

  it('should fit very tall and very wide photos into the 16383 px limit of WebP and AVIF', async () => {
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'long-photo-'));
    try {
      const tallPath = path.join(outDir, 'tall.png');
      const widePath = path.join(outDir, 'wide.png');
      const background = {r: 255, g: 255, b: 255};
      await sharp({create: {width: 1000, height: 24000, channels: 3, background}}).png().toFile(tallPath);
      await sharp({create: {width: 24000, height: 1000, channels: 3, background}}).png().toFile(widePath);
      for (const [mediaPath, ext] of [[tallPath, 'webp'], [tallPath, 'avif'], [widePath, 'webp']]) {
        const outPath = path.join(outDir, path.basename(mediaPath) + '.' + ext);
        await PhotoWorker.render({
          type: ThumbnailSourceType.Photo,
          mediaPath,
          size: 1440,
          outPath,
          makeSquare: false,
          useLanczos3: true,
          quality: 80,
          smartSubsample: true,
          sharpOptions: {},
          animate: false
        } as MediaRendererInput);
        const {width, height} = await sharp(outPath).metadata();
        expect(Math.max(width, height), outPath).to.equal(16383);
        expect(Math.min(width, height), outPath).to.be.closeTo(683, 1);
      }
    } finally {
      fs.rmSync(outDir, {recursive: true, force: true});
    }
  });

});
