import {expect} from 'chai';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {ExtensionConfigWrapper} from '../../../../../src/backend/model/extension/ExtensionConfigWrapper';
import {TAGS} from '../../../../../src/common/config/public/ClientConfig';
import {TestHelper} from '../../../../TestHelper';
import {ProjectPath} from '../../../../../src/backend/ProjectPath';
import {PrivateConfigClass} from '../../../../../src/common/config/private/PrivateConfigClass';
import {ConfigClassBuilder} from 'typeconfig/node';
import {ConfigClassOptions, IConfigClass} from 'typeconfig/common';
import {ServerConfig} from '../../../../../src/common/config/private/PrivateConfig';
import {LightBoxTitleTexts, NavigationLinkTypes} from '../../../../../src/common/config/Enums';
import {SortByTypes} from '../../../../../src/common/entities/SortingMethods';

// to help WebStorm to handle the test cases
declare let describe: any;
declare const before: any;
declare const after: any;
declare const beforeEach: any;
declare const afterEach: any;
declare const it: any;


describe('ExtensionConfigWrapper', () => {
  before(TestHelper.resetConfig);

  const get = async () => JSON.parse(JSON.stringify((await ExtensionConfigWrapper.original()).toJSON({
    attachState: true,
    attachVolatile: true,
    skipTags: {secret: true} as TAGS
  })));

  it('should load original config multiple times with the same result', async () => {
    const a = await get();
    const b = await get();
    expect(b).to.deep.equal(a);
    const c = await get();
    expect(c).to.deep.equal(a);
  });

  describe('config of upstream PiGallery2 (rewrite fork)', () => {
    const configPath = path.join(TestHelper.TMP_DIR, 'upstream-config', 'config.json');

    afterEach(() => {
      fs.rmSync(path.dirname(configPath), {recursive: true, force: true});
    });

    const loadFrom = (json: unknown): PrivateConfigClass & IConfigClass => {
      fs.mkdirSync(path.dirname(configPath), {recursive: true});
      fs.writeFileSync(configPath, JSON.stringify(json));
      ExtensionConfigWrapper.dropRemovedFeatures(configPath);
      const pc = ConfigClassBuilder.attachPrivateInterface(new PrivateConfigClass());
      (pc.__options as ConfigClassOptions<ServerConfig>).configPath = configPath;
      pc.loadSync(); // throws on a value that is not valid any more
      return pc;
    };

    it('should load it without the settings of the removed features', () => {
      const pc = loadFrom({
        Server: {trustProxy: 'uniquelocal'},
        Gallery: {
          NavBar: {links: [{type: 'gallery'}, {type: 'albums'}, {type: 'faces'}, {type: 2}]},
          // 8: the persons title, upstream's default of bottomLeftSubtitle
          Lightbox: {Titles: {topLeftTitle: [6], bottomLeftTitle: [10, 9], bottomLeftSubtitle: [8], topLeftSubtitle: [5, 'persons']}}
        },
        // upstream's default album cover sorting
        AlbumCover: {Sorting: [{method: 'Rating', ascending: false}, {method: 'PersonCount', ascending: false}]},
        Faces: {enabled: true, sorting: {method: 'PersonCount', ascending: true}},
        Map: {enabled: true},
        Jobs: {
          scheduled: [
            {name: 'Photo Converting', jobName: 'Photo Converting', config: {}, allowParallelRun: false,
              trigger: {type: 'after', afterScheduleName: 'Indexing'}},
            {name: 'GPX Compression', jobName: 'GPX Compression', config: {}, allowParallelRun: false,
              trigger: {type: 'after', afterScheduleName: 'Photo Converting'}},
            {name: 'Temp Folder Cleaning', jobName: 'Temp Folder Cleaning', config: {}, allowParallelRun: false,
              trigger: {type: 'after', afterScheduleName: 'GPX Compression'}},
          ]
        }
      });

      // the rest of the config is kept
      expect(pc.Server.trustProxy).to.equal('uniquelocal');
      expect(pc.Gallery.NavBar.links.map(l => l.type)).to.deep.equal([NavigationLinkTypes.gallery, NavigationLinkTypes.albums]);
      expect(pc.Gallery.Lightbox.Titles.topLeftTitle).to.deep.equal([6]);
      expect(pc.Gallery.Lightbox.Titles.bottomLeftTitle).to.deep.equal([10, 9]);
      expect(pc.Gallery.Lightbox.Titles.topLeftSubtitle).to.deep.equal([5]);
      // nothing left: the default
      expect(pc.Gallery.Lightbox.Titles.bottomLeftSubtitle).to.deep.equal([LightBoxTitleTexts.keywords]);
      expect(pc.AlbumCover.Sorting.map(s => s.method)).to.deep.equal([SortByTypes.Rating]);
      // the job after the removed one runs after the removed one's trigger
      expect(pc.Jobs.scheduled.map(s => s.jobName)).to.deep.equal(['Photo Converting', 'Temp Folder Cleaning']);
      expect(pc.Jobs.scheduled[1].trigger.afterScheduleName).to.equal('Photo Converting');
    });

    it('should not touch a config without removed settings', () => {
      const json = {Server: {trustProxy: 'uniquelocal'}, Gallery: {NavBar: {links: [{type: 'gallery'}]}}};
      fs.mkdirSync(path.dirname(configPath), {recursive: true});
      fs.writeFileSync(configPath, JSON.stringify(json));
      const before = fs.statSync(configPath).mtimeMs;

      expect(ExtensionConfigWrapper.dropRemovedFeatures(configPath)).to.equal(false);
      expect(fs.readFileSync(configPath, 'utf8')).to.equal(JSON.stringify(json));
      expect(fs.statSync(configPath).mtimeMs).to.equal(before);
    });
  });

  describe('extensions', () => {
    const tmpDir = path.join(__dirname, 'tmp_ext_config');
    let origExtFolder: string;

    const writeExtension = (folder: string, files: Record<string, string>): void => {
      fs.mkdirSync(path.join(tmpDir, folder), {recursive: true});
      fs.writeFileSync(path.join(tmpDir, folder, 'server.js'), 'module.exports.init = async () => {};');
      for (const [name, content] of Object.entries(files)) {
        fs.writeFileSync(path.join(tmpDir, folder, name), content);
      }
    };

    const engines = (range: string): string => JSON.stringify({name: 'ext', engines: {pigallery2: range}});

    beforeEach(() => {
      origExtFolder = ProjectPath.ExtensionFolder;
      ProjectPath.ExtensionFolder = tmpDir;
    });

    afterEach(() => {
      ProjectPath.ExtensionFolder = origExtFolder;
      fs.rmSync(tmpDir, {recursive: true, force: true});
    });

    after(TestHelper.resetConfig);

    it('should tell the settings page the app version range of every extension and whether it matches', async () => {
      writeExtension('matching', {'package.json': engines('>=1.0.0-0')});
      writeExtension('other-version', {'package.json': engines('<1')});
      writeExtension('no-range', {'package.json': JSON.stringify({name: 'ext'})});
      writeExtension('no-package-json', {});

      const extensions = (await get()).Extensions.extensions;

      const state = (folder: string): unknown => ({
        range: extensions[folder].appVersionRange,
        matches: extensions[folder].appVersionMatches
      });
      expect(state('matching')).to.deep.equal({range: '>=1.0.0-0', matches: true});
      expect(state('other-version')).to.deep.equal({range: '<1', matches: false});
      expect(state('no-range')).to.deep.equal({range: '', matches: true});
      expect(state('no-package-json')).to.deep.equal({range: '', matches: true});
    });

    it('should read the range again on every load', async () => {
      writeExtension('ext', {'package.json': engines('<1')});
      expect((await get()).Extensions.extensions.ext.appVersionMatches).to.be.false;

      writeExtension('ext', {'package.json': engines('>=1.0.0-0')});
      expect((await get()).Extensions.extensions.ext.appVersionMatches).to.be.true;
    });

    it('should load the config even if the config.js of an extension throws', async () => {
      writeExtension('broken', {'config.js': 'throw new Error("built for another app version");'});

      const extensions = (await get()).Extensions.extensions;

      expect(extensions.broken.path).to.equal('broken');
    });
  });
});
