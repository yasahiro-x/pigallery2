import {ConfigClassOptions, IConfigClass} from 'typeconfig/common';
import {PrivateConfigClass} from '../../../common/config/private/PrivateConfigClass';
import {ConfigClassBuilder} from 'typeconfig/node';
import {ExtensionConfigTemplateLoader} from './ExtensionConfigTemplateLoader';
import {NotificationManager} from '../NotifocationManager';
import {ServerConfig} from '../../../common/config/private/PrivateConfig';
import * as fs from 'node:fs';


const LOG_TAG = '[ExtensionConfigWrapper]';

interface UpstreamScheduleJSON {
  name?: string;
  jobName?: string;
  trigger?: { type?: string | number, afterScheduleName?: string };
}

// the parts of an upstream config.json that ExtensionConfigWrapper.dropRemovedFeatures() reads
interface UpstreamConfigJSON {
  Gallery?: { NavBar?: { links?: { type?: string | number }[] }, Lightbox?: { Titles?: Record<string, unknown> } };
  Jobs?: { scheduled?: UpstreamScheduleJSON[] };
}

/**
 * Wraps to the original config and makes sure all extension-related configs are loaded
 */
export class ExtensionConfigWrapper {

  /**
   * The rewrite fork removed faces and maps. A config.json of upstream PiGallery2 still has their values (the Faces link,
   * the persons title, sorting by person count, the GPX jobs), and typeconfig
   * rejects the whole file for one value that isn't valid any more (e.g. the persons title, upstream's default).
   * This removes them from the file, so the rest of the config loads.
   * @returns whether the file changed
   */
  public static dropRemovedFeatures(configPath: string | undefined): boolean {
    if (!configPath || !fs.existsSync(configPath)) {
      return false;
    }
    let config: UpstreamConfigJSON;
    try {
      config = JSON.parse(fs.readFileSync(configPath, 'utf8')) as UpstreamConfigJSON;
    } catch {
      return false; // typeconfig reports a broken file
    }
    let changed = false;

    // the Faces link of the navbar
    const links = config.Gallery?.NavBar?.links;
    if (Array.isArray(links)) {
      const kept = links.filter(l => l?.type !== 'faces' && l?.type !== 2);
      if (kept.length !== links.length) {
        config.Gallery!.NavBar!.links = kept;
        changed = true;
      }
    }

    // the persons title of the lightbox (8)
    const titles = config.Gallery?.Lightbox?.Titles;
    if (titles && typeof titles === 'object') {
      for (const [key, value] of Object.entries(titles)) {
        if (!Array.isArray(value)) {
          continue;
        }
        const kept = value.filter(t => t !== 'persons' && t !== 8);
        if (kept.length !== value.length) {
          changed = true;
          if (kept.length > 0) {
            titles[key] = kept;
          } else {
            delete titles[key]; // nothing left: the default
          }
        }
      }
    }

    // sorting by person count (e.g. in upstream's default album cover sorting): drop that sorting, wherever it is
    const isPersonCountSorting = (v: unknown): boolean =>
      !!v && typeof v === 'object' && ['PersonCount', 40].includes((v as { method?: unknown }).method as string | number);
    const dropPersonCountSorting = (node: unknown): void => {
      if (Array.isArray(node)) {
        const items: unknown[] = node;
        const kept = items.filter(v => !isPersonCountSorting(v));
        if (kept.length !== items.length) {
          items.splice(0, items.length, ...kept);
          changed = true;
        }
        items.forEach(dropPersonCountSorting);
      } else if (node && typeof node === 'object') {
        for (const [key, value] of Object.entries(node)) {
          if (isPersonCountSorting(value)) {
            delete (node as Record<string, unknown>)[key]; // the default
            changed = true;
          } else {
            dropPersonCountSorting(value);
          }
        }
      }
    };
    dropPersonCountSorting(config);

    // the GPX jobs: the jobs that ran after them run after their trigger instead
    const scheduled = config.Jobs?.scheduled;
    if (Array.isArray(scheduled)) {
      const removedJobs = ['GPX Compression', 'Delete Compressed GPX'];
      for (const removed of scheduled.filter(s => removedJobs.includes(s?.jobName ?? ''))) {
        for (const s of scheduled) {
          if (s?.trigger?.afterScheduleName === removed.name) {
            s.trigger = removed.trigger;
          }
        }
      }
      const kept = scheduled.filter(s => !removedJobs.includes(s?.jobName ?? ''));
      if (kept.length !== scheduled.length) {
        config.Jobs!.scheduled = kept;
        changed = true;
      }
    }

    if (changed) {
      console.warn(LOG_TAG, 'Removed the settings of faces and maps (removed features) from ' + configPath);
      fs.writeFileSync(configPath, JSON.stringify(config, null, 4));
    }
    return changed;
  }

  static async original(showDetailedError = false): Promise<PrivateConfigClass & IConfigClass> {
    const pc = ConfigClassBuilder.attachPrivateInterface(new PrivateConfigClass());
    ExtensionConfigTemplateLoader.Instance.loadExtensionTemplates(pc);
    try {
      // make sure the config file exists by the time we load it.
      // TODO: remove this once typeconfig is fixed and can properly load defaults in arrays
      ExtensionConfigWrapper.dropRemovedFeatures((pc.__options as ConfigClassOptions<ServerConfig>).configPath);
      if (!fs.existsSync((pc.__options as ConfigClassOptions<ServerConfig>).configPath ?? '')) {
        await pc.load();
      }
      await pc.load(); // loading the basic configs, but we do not know the extension config hierarchy yet

      // TODO make sure that all extensions are present even after loading them from file
    } catch (e) {
      console.error(LOG_TAG, 'Error during loading config. Reverting to defaults.');
      console.error(e);
      if (showDetailedError) {
        console.error(LOG_TAG, 'This is most likely due to: 1) you added a bad configuration in the server.json OR 2) The configuration changed in the latest release.');
        NotificationManager.error('Can\'t load config. Reverting to default. This is most likely due to: 1) you added a bad configuration in the server.json OR 2) The configuration changed in the latest release.', String(e));
      }
    }
    return pc;
  }


  static originalSync(showDetailedError = false): PrivateConfigClass & IConfigClass {
    const pc = ConfigClassBuilder.attachPrivateInterface(new PrivateConfigClass());
    ExtensionConfigTemplateLoader.Instance.loadExtensionTemplates(pc);
    try {
      // make sure the config file exists by the time we load it.
      // TODO: remove this once typeconfig is fixed and can properly load defaults in arrays
      ExtensionConfigWrapper.dropRemovedFeatures((pc.__options as ConfigClassOptions<ServerConfig>).configPath);
      if (!fs.existsSync((pc.__options as ConfigClassOptions<ServerConfig>).configPath ?? '')) {
        pc.loadSync();
      }
      pc.loadSync(); // loading the basic configs, but we do not know the extension config hierarchy yet
      // TODO make sure that all extensions are present even after loading them from file
    } catch (e) {
      console.error(LOG_TAG, 'Error during loading config. Reverting to defaults.');
      console.error(e);
      if (showDetailedError) {
        console.error(LOG_TAG, 'This is most likely due to: 1) you added a bad configuration in the server.json OR 2) The configuration changed in the latest release.');
        NotificationManager.error('Ca\'nt load config. Reverting to default. This is most likely due to: 1) you added a bad configuration in the server.json OR 2) The configuration changed in the latest release.', String(e));
      }
    }
    return pc;
  }
}
