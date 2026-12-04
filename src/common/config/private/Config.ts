import {ExtensionConfigWrapper} from '../../../backend/model/extension/ExtensionConfigWrapper';
import {PrivateConfigClass} from './PrivateConfigClass';
import {ConfigClassBuilder} from 'typeconfig/node';
import {ConfigClassOptions} from 'typeconfig/common';
import {ServerConfig} from './PrivateConfig';
import {ProjectPath} from '../../../backend/ProjectPath';
import {SupportedFormats} from '../../SupportedFormats';

// we need to know the location of the extensions to load the full config (including the extensions)
const pre = ConfigClassBuilder.attachPrivateInterface(new PrivateConfigClass());
// a config.json of upstream PiGallery2 would fail to load
ExtensionConfigWrapper.dropRemovedFeatures((pre.__options as ConfigClassOptions<ServerConfig>).configPath);
try {
  pre.loadSync({preventSaving: true});
} catch (e) { /* empty */
  console.error(e);
}
// load extension paths before full config load
ProjectPath.init(pre);

export const Config = ExtensionConfigWrapper.originalSync(true);
// set actual config
ProjectPath.init(Config);
SupportedFormats.init(Config);
