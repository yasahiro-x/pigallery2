import {Config} from '../../../../common/config/private/Config';
import {DefaultsJobs} from '../../../../common/entities/job/JobDTO';
import {FileJob} from './FileJob';
import {VideoProcessing} from '../../fileaccess/fileprocessing/VideoProcessing';
import {Logger} from '../../../Logger';
import * as path from 'node:path';

export class VideoConvertingJob extends FileJob {
  public readonly Name = DefaultsJobs[DefaultsJobs['Video Converting']];

  constructor() {
    super({noPhoto: true, noMetaFile: true});
  }


  override get LOG_TAG(): string {
    return '[VideoConvertingJob]';
  }

  public get Supported(): boolean {
    return Config.Media.Video.enabled === true;
  }

  protected async shouldProcess(mPath: string): Promise<boolean> {
    // browsers play WebM: transcoding it would only cost hours of CPU on a big library
    if (path.extname(mPath).toLowerCase() === '.webm') {
      return false;
    }
    return !(await VideoProcessing.convertedVideoExist(mPath));
  }

  protected async processFile(mPath: string): Promise<void> {
    await VideoProcessing.convertVideo(mPath);
    if (global.gc) {
      Logger.silly(this.LOG_TAG, 'Triggering gc');
      global.gc();
    }
  }
}
