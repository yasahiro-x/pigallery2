import {expect} from 'chai';
import {Config} from '../../../../src/common/config/private/Config';
import {TestHelper} from '../../../TestHelper';

describe('ClientPhotoConfig thumbnail map', () => {
  before(TestHelper.resetConfig);

  // the app version the browsers get is the hash of the client config: a change reloads every open page
  it('should not change the config', () => {
    const before = JSON.stringify(Config.getClientConfig());
    Config.Media.Photo.generateThumbnailMap();
    expect(Config.Media.Photo.thumbnailSizes).to.deep.equal([320, 540, 1080, 2160]);
    expect(JSON.stringify(Config.getClientConfig())).to.equal(before);
  });
});
