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
import {
  SearchQueryDTO,
  SearchQueryTypes,
  TextSearch
} from '../../../../src/common/entities/SearchQueryDTO';
import {SearchQueryUtils} from '../../../../src/common/SearchQueryUtils';

process.env['NODE_ENV'] = 'test';
chai.should();
chai.use(chaiHttp);

// to help WebStorm to handle the test cases
declare let describe: any;
declare const it: any;

/**
 * Searches that can't be answered: a random photo link that matches nothing (#1313).
 */
const tmpDescribe = describe;
describe = DBTestHelper.describe();

describe('Search errors', (sqlHelper: DBTestHelper) => {
  before(TestHelper.resetConfig);
  describe = tmpDescribe;

  const PHOTO = 'abbey.jpg';
  let server: Server;

  before(async () => {
    await sqlHelper.initDB();
    const folder = path.join(TestHelper.TMP_DIR, 'search-errors-gallery');
    fs.mkdirSync(folder, {recursive: true});
    fs.copyFileSync(path.join(__dirname, '../../assets/exiftool.jpg'), path.join(folder, PHOTO));
    Config.Users.authenticationRequired = false;
    Config.Media.folder = folder;
    Config.Media.tempFolder = path.join(TestHelper.TMP_DIR, 'search-errors-temp');
    ProjectPath.reset();
    server = new Server(false);
    await server.onStarted.wait();
    await ObjectManagers.getInstance().IndexingManager.indexDirectory('.', true);

  });

  after(async () => {
    await sqlHelper.clearDB();
  });

  const get = (url: string): Promise<any> =>
    (request.execute(server.Server) as SuperAgentStatic).get(Config.Server.apiPath + url);
  const q = (query: SearchQueryDTO): string => encodeURIComponent(JSON.stringify(query));

  describe('random photo link that matches nothing (#1313)', () => {
    const noMatch = (): string => '/gallery/random/' + q({type: SearchQueryTypes.file_name, value: 'no such photo'} as TextSearch);

    // the link opens in a browser, a frame or an <img>: a plain text for a person, the status for the rest
    it('should answer HTTP 404 with a plain text, not an image and not a crash', async () => {
      const res = await get(noMatch());

      res.should.have.status(404);
      expect(res.headers['content-type']).to.contain('text/plain');
      expect(res.text).to.equal('No photos match this random link.');
      // the server keeps working, also for a random link that matches
      const ok = await get('/gallery/random/' + q({type: SearchQueryTypes.file_name, value: 'abbey'} as TextSearch));
      ok.should.have.status(200);
      expect(ok.headers['content-type']).to.equal('image/jpeg');
    });
  });

  describe('random photo link of the gallery', () => {
    // the "Random link" dialog builds the link from the shortened query of the search page urls
    it('should answer a photo of the shortened query', async () => {
      const res = await get('/gallery/random/' + encodeURIComponent(SearchQueryUtils.urlify({type: SearchQueryTypes.file_name, value: 'abbey'} as TextSearch)));

      res.should.have.status(200);
      expect(res.headers['content-type']).to.equal('image/jpeg');
    });
  });
});
