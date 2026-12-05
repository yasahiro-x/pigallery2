import {ReIndexingSensitivity} from '../../../../src/common/config/Enums';
import {Config} from '../../../../src/common/config/private/Config';
import {Server} from '../../../../src/backend/server';
import * as path from 'node:path';
import * as fs from 'node:fs';
import * as chai from 'chai';
import {expect} from 'chai';
import {default as chaiHttp, request} from 'chai-http';
import {SuperAgentStatic} from 'superagent';
import {DBTestHelper} from '../../DBTestHelper';
import {TestHelper} from '../../../TestHelper';
import {ProjectPath} from '../../../../src/backend/ProjectPath';
import {ObjectManagers} from '../../../../src/backend/model/ObjectManagers';
import {ContentWrapper, ContentWrapperUtils, PackedContentWrapper} from '../../../../src/common/entities/ContentWrapper';
import {ErrorCodes} from '../../../../src/common/entities/Error';
import {UserDTO, UserRoles} from '../../../../src/common/entities/UserDTO';
import {PhotoProcessing} from '../../../../src/backend/model/fileaccess/fileprocessing/PhotoProcessing';
import {VideoProcessing} from '../../../../src/backend/model/fileaccess/fileprocessing/VideoProcessing';
import {SearchQueryTypes, TextSearch} from '../../../../src/common/entities/SearchQueryDTO';
import {QueryParams} from '../../../../src/common/QueryParams';

process.env['NODE_ENV'] = 'test';
chai.should();
chai.use(chaiHttp);

// to help WebStorm to handle the test cases
declare let describe: any;
declare const it: any;

/**
 * Deleting a media file from the lightbox (rewrite fork): the file, its converted files, its sidecar and its DB row go.
 */
const tmpDescribe = describe;
describe = DBTestHelper.describe();

describe('Delete media', (sqlHelper: DBTestHelper) => {
  before(TestHelper.resetConfig);
  describe = tmpDescribe;

  const assets = path.join(__dirname, '../../assets');
  // accents on purpose: non-ASCII names must be deletable too
  const DIR = 'Árvíztűrő 2024';
  const DELETED = 'tükörfúrógép.jpg';
  const KEPT = 'kept.jpg';
  const VIDEO = 'clip.mp4';
  // a live photo pair shares the sidecar named without the extension
  const LIVE = 'live.jpg';
  const LIVE_VIDEO = 'live.mp4';

  let galleryFolder: string;
  let server: Server;

  const dirPath = (...p: string[]): string => path.join(galleryFolder, DIR, ...p);
  const thumbnails = (fullPath: string): string[] => Config.Media.Photo.generateThumbnailMapEntries()
    .map(t => PhotoProcessing.generateConvertedPath(fullPath, t.size));

  const setUp = async (): Promise<void> => {
    await sqlHelper.initDB();
    galleryFolder = path.join(TestHelper.TMP_DIR, 'delete-gallery');
    fs.rmSync(galleryFolder, {recursive: true, force: true});
    fs.mkdirSync(dirPath(), {recursive: true});
    fs.copyFileSync(path.join(assets, 'old_photo.jpg'), dirPath(DELETED));
    fs.writeFileSync(dirPath(DELETED + '.xmp'), '<x:xmpmeta xmlns:x="adobe:ns:meta/"></x:xmpmeta>');
    fs.copyFileSync(path.join(assets, 'exiftool.jpg'), dirPath(KEPT));
    fs.copyFileSync(path.join(assets, 'sidecar/bunny_1sec.mp4'), dirPath(VIDEO));
    fs.copyFileSync(path.join(assets, 'date_issue.jpg'), dirPath(LIVE));
    fs.copyFileSync(path.join(assets, 'sidecar/bunny_1sec.mp4'), dirPath(LIVE_VIDEO));
    fs.writeFileSync(dirPath('live.xmp'), '<x:xmpmeta xmlns:x="adobe:ns:meta/"></x:xmpmeta>');
    fs.copyFileSync(path.join(assets, 'date_issue.jpg'), path.join(galleryFolder, 'root.jpg'));

    Config.Media.folder = galleryFolder;
    Config.Media.tempFolder = path.join(TestHelper.TMP_DIR, 'delete-temp');
    // never reindex: the listing shows what the delete left in the DB
    Config.Indexing.reIndexingSensitivity = ReIndexingSensitivity.never;
    ProjectPath.reset();
    server = new Server(false);
    await server.onStarted.wait();
    await ObjectManagers.getInstance().UserManager.createUser({name: 'user', password: 'user', role: UserRoles.User} as UserDTO);

    const im = ObjectManagers.getInstance().IndexingManager;
    await im.indexDirectory('.', true);
    await im.indexDirectory(DIR, true);
    for (const f of [...thumbnails(dirPath(DELETED)), ...thumbnails(dirPath(VIDEO)), VideoProcessing.generateConvertedFilePath(dirPath(VIDEO))]) {
      fs.mkdirSync(path.dirname(f), {recursive: true});
      fs.writeFileSync(f, 'converted');
    }
  };

  const tearDown = async (): Promise<void> => {
    await ObjectManagers.getInstance().IndexingManager.SavingReady;
    await sqlHelper.clearDB();
    TestHelper.resetConfig();
  };

  const login = async (name: string): Promise<string[]> => {
    const res = await (request.execute(server.Server) as SuperAgentStatic)
      .post(Config.Server.apiPath + '/user/login')
      .send({loginCredential: {username: name, password: name, rememberMe: false}});
    return res.headers['set-cookie'] as unknown as string[];
  };

  const enc = (p: string): string => p.split('/').map(encodeURIComponent).join('/');

  const deleteMedia = async (cookie: string[], name: string) =>
    request.execute(server.Server)
      .delete(Config.Server.apiPath + '/gallery/content/' + enc(DIR + '/' + name))
      .set('Cookie', cookie);

  const list = async (cookie: string[], query: Record<string, number> = {}): Promise<ContentWrapper> => {
    const res = await request.execute(server.Server)
      .get(Config.Server.apiPath + '/gallery/content/' + enc(DIR))
      .query(query)
      .set('Cookie', cookie);
    res.should.have.status(200);
    expect(res.body.error).to.equal(null);
    return ContentWrapperUtils.unpack(res.body.result as PackedContentWrapper);
  };

  const mediaNames = (cw: ContentWrapper): string[] => (cw.directory?.media ?? []).map(m => m.name).sort();

  beforeEach(setUp);
  afterEach(tearDown);

  it('should delete the file, its thumbnails, its sidecar and its DB row', async () => {
    const cookie = await login('admin');
    const before = await list(cookie);

    const res = await deleteMedia(cookie, DELETED);
    res.should.have.status(200);
    expect(res.body.error).to.equal(null);

    expect(fs.existsSync(dirPath(DELETED))).to.equal(false);
    expect(fs.existsSync(dirPath(DELETED + '.xmp'))).to.equal(false);
    for (const t of thumbnails(dirPath(DELETED))) {
      expect(fs.existsSync(t), t).to.equal(false);
    }
    // the others stay
    expect(fs.existsSync(dirPath(KEPT))).to.equal(true);
    expect(fs.existsSync(thumbnails(dirPath(VIDEO))[0])).to.equal(true);

    expect(mediaNames(await list(cookie))).to.deep.equal([VIDEO, KEPT, LIVE, LIVE_VIDEO].sort());
    // a client that cached the old listing gets the new one
    const cached = await list(cookie, {
      [QueryParams.gallery.knownLastModified]: before.directory!.lastModified,
      [QueryParams.gallery.knownLastScanned]: before.directory!.lastScanned!
    });
    expect(mediaNames(cached)).to.not.include(DELETED);

    const search = await request.execute(server.Server)
      .get(Config.Server.apiPath + '/search/' + encodeURIComponent(JSON.stringify({type: SearchQueryTypes.file_name, value: DELETED} as TextSearch)))
      .set('Cookie', cookie);
    expect(ContentWrapperUtils.unpack(search.body.result).searchResult!.media ?? []).to.deep.equal([]);
  });

  it('should delete the converted video of a video', async () => {
    const cookie = await login('admin');
    (await deleteMedia(cookie, VIDEO)).should.have.status(200);
    expect(fs.existsSync(dirPath(VIDEO))).to.equal(false);
    expect(fs.existsSync(VideoProcessing.generateConvertedFilePath(dirPath(VIDEO)))).to.equal(false);
    for (const t of thumbnails(dirPath(VIDEO))) {
      expect(fs.existsSync(t), t).to.equal(false);
    }
  });

  it('should keep a sidecar that another file of the same name uses', async () => {
    const cookie = await login('admin');
    (await deleteMedia(cookie, LIVE)).should.have.status(200);
    expect(fs.existsSync(dirPath(LIVE))).to.equal(false);
    expect(fs.existsSync(dirPath('live.xmp'))).to.equal(true);
    expect(fs.existsSync(dirPath(LIVE_VIDEO))).to.equal(true);
  });

  it('should not let a non-admin delete', async () => {
    const res = await deleteMedia(await login('user'), DELETED);
    res.should.have.status(403);
    res.body.error.code.should.equal(ErrorCodes.NOT_AUTHORISED);
    expect(fs.existsSync(dirPath(DELETED))).to.equal(true);
  });

  it('should not touch the DB when the disk refuses the delete (read-only mount)', async () => {
    const cookie = await login('admin');
    const rm = fs.promises.rm;
    fs.promises.rm = (async (p: fs.PathLike, o?: fs.RmOptions) => {
      if (String(p) === dirPath(DELETED)) {
        throw Object.assign(new Error('EROFS: read-only file system'), {code: 'EROFS'});
      }
      return rm(p, o);
    }) as typeof fs.promises.rm;
    try {
      const res = await deleteMedia(cookie, DELETED);
      res.should.have.status(403);
      res.body.error.code.should.equal(ErrorCodes.PERMISSION_DENIED);
    } finally {
      fs.promises.rm = rm;
    }
    expect(fs.existsSync(dirPath(DELETED))).to.equal(true);
    expect(fs.existsSync(thumbnails(dirPath(DELETED))[0])).to.equal(true);
    expect(mediaNames(await list(cookie))).to.include(DELETED);
  });

  it('should answer a not existing media with an error', async () => {
    const res = await deleteMedia(await login('admin'), 'missing.jpg');
    expect(res.body.error.code).to.equal(ErrorCodes.PATH_ERROR);
  });
});
