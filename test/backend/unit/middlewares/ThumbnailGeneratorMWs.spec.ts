import * as path from 'node:path';
import * as os from 'node:os';
import {promises as fsp} from 'node:fs';
import {expect} from 'chai';
import {Request, Response} from 'express';
import {Config} from '../../../../src/common/config/private/Config';
import {ProjectPath} from '../../../../src/backend/ProjectPath';
import {ThumbnailGeneratorMWs} from '../../../../src/backend/middlewares/thumbnail/ThumbnailGeneratorMWs';
import {PhotoProcessing} from '../../../../src/backend/model/fileaccess/fileprocessing/PhotoProcessing';
import {ContentWrapper} from '../../../../src/common/entities/ContentWrapper';
import {MediaDTO} from '../../../../src/common/entities/MediaDTO';
import {ParentDirectoryDTO} from '../../../../src/common/entities/DirectoryDTO';
import {TestHelper} from '../../../TestHelper';

declare const before: any;
declare const after: any;
declare const describe: any;
declare const it: any;

const photo = (name: string, dirPath: string, dirName: string): MediaDTO =>
  ({name, directory: {path: dirPath, name: dirName}} as MediaDTO);

describe('ThumbnailGeneratorMWs', () => {
  before(TestHelper.resetConfig);

  let tmp: string;
  before(async () => {
    tmp = await fsp.mkdtemp(path.join(os.tmpdir(), 'pg-thumb-'));
    Config.Media.folder = path.join(tmp, 'images');
    Config.Media.tempFolder = path.join(tmp, 'temp');
    Config.Media.Photo.thumbnailSizes = [240, 480];
    ProjectPath.reset();
  });
  after(async () => {
    await fsp.rm(tmp, {recursive: true, force: true});
    await TestHelper.resetConfig();
    ProjectPath.reset();
  });

  const writeThumbnail = async (dir: string, name: string, size: number): Promise<void> => {
    const th = PhotoProcessing.generateConvertedPath(path.join(ProjectPath.ImageFolder, dir, name), size);
    await fsp.mkdir(path.dirname(th), {recursive: true});
    await fsp.writeFile(th, '');
  };

  const run = async (cw: ContentWrapper): Promise<unknown> => {
    let nextArg: unknown = 'not called';
    await ThumbnailGeneratorMWs.addThumbnailInformation(
      {resultPipe: cw} as Request, {} as Response, (err?: unknown) => {
        nextArg = err;
      });
    return nextArg;
  };

  it('should mark the thumbnails of a directory listing that are not generated yet', async () => {
    const bits = Object.fromEntries(Config.Media.Photo.generateThumbnailMapEntries().map(e => [e.size, e.bit]));
    await writeThumbnail('trip', 'a.jpg', 240);
    await writeThumbnail('trip', 'a.jpg', 480);
    await writeThumbnail('trip', 'a.jpg', Config.Media.Photo.iconSize);
    await writeThumbnail('trip', 'b.jpg', 240);
    await writeThumbnail('other', 'cover.jpg', 480);

    const a = photo('a.jpg', '.', 'trip');
    const b = photo('b.jpg', '.', 'trip');
    const c = photo('c.jpg', '.', 'trip');
    const cover = photo('cover.jpg', '.', 'other');
    const directory = {
      path: '.', name: 'trip', media: [a, b, c], cache: {cover}
    } as unknown as ParentDirectoryDTO;

    expect(await run({directory} as ContentWrapper)).to.equal(undefined);

    expect(a.missingThumbnails).to.equal(undefined);
    expect(b.missingThumbnails).to.equal(bits[480] + bits[Config.Media.Photo.iconSize]);
    expect(c.missingThumbnails).to.equal(bits[240] + bits[480] + bits[Config.Media.Photo.iconSize]);
    expect(cover.missingThumbnails).to.equal(bits[240] + bits[Config.Media.Photo.iconSize]);
  });

  it('should mark the missing thumbnails of the subfolder covers', async () => {
    const bits = Object.fromEntries(Config.Media.Photo.generateThumbnailMapEntries().map(e => [e.size, e.bit]));
    await writeThumbnail(path.join('trip', 'day 2'), 'sub.jpg', 240);
    // the cover of a subfolder can come from a deeper folder
    const subCover = photo('sub.jpg', 'trip', 'day 2');
    const deepCover = photo('deep.jpg', path.join('trip', 'day 3'), 'evening');
    const directory = {
      path: '.', name: 'trip', media: [],
      directories: [
        {path: 'trip', name: 'day 2', cache: {cover: subCover}},
        {path: 'trip', name: 'day 3', cache: {cover: deepCover}},
        {path: 'trip', name: 'empty', cache: {}}
      ]
    } as unknown as ParentDirectoryDTO;

    await run({directory} as ContentWrapper);

    expect(subCover.missingThumbnails).to.equal(bits[480] + bits[Config.Media.Photo.iconSize]);
    expect(deepCover.missingThumbnails).to.equal(bits[240] + bits[480] + bits[Config.Media.Photo.iconSize]);
  });

  it('should mark the thumbnails of search results in folders without a thumbnail folder', async () => {
    const bits = Object.fromEntries(Config.Media.Photo.generateThumbnailMapEntries().map(e => [e.size, e.bit]));
    await writeThumbnail(path.join('trip', 'day 1'), 'á.jpg', 480);
    const found = photo('á.jpg', 'trip', 'day 1');
    const noFolder = photo('x.jpg', 'trip', 'never visited');

    await run({searchResult: {media: [found, noFolder]}} as ContentWrapper);

    expect(found.missingThumbnails).to.equal(bits[240] + bits[Config.Media.Photo.iconSize]);
    expect(noFolder.missingThumbnails).to.equal(bits[240] + bits[480] + bits[Config.Media.Photo.iconSize]);
  });
});
