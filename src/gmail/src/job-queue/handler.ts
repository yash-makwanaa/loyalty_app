import { Job } from 'bullmq';
import { logger } from '@cashoco/shared';
import { JobStore } from './models';
import { platformsRegistry } from '../platforms';
import { getQueue } from './queue';
import { GmailAccount } from '../models';
import { JOB_TYPES } from '../utils/constants';

export async function jobHandler(job: Job): Promise<void> {
  const userId = job.data.userId;
  const userEmail = job.data.userEmail;
  const gmailAccountId = job.data.gmailAccountId;
  const platform = job.data.platform;
  const trackerId = job.data.trackerId;
  const country = job.data.country;
  const isGeoSensitive = process.env.IS_GEO_SENSITIVE?.toLowerCase() === 'true';
  const type = job.data.type;

  if (type == JOB_TYPES.SCRAPER) {
    if (platform == null || platform == '' || platform == undefined) {
      logger.error(`platform is not recieved`);
    } else if (
      (platform === 'all' && country === 'IN') ||
      (platform === 'all' && !isGeoSensitive)
    ) {
      const queue = getQueue();
      await GmailAccount.updateOne(
        { id: gmailAccountId },
        { pendingJobCount: Object.keys(platformsRegistry).length },
      );
      Object.keys(platformsRegistry).forEach((platform) => {
        queue.add(`fetch_${platform}_data`, {
          userEmail: userEmail,
          userId: userId,
          gmailAccountId: gmailAccountId,
          trackerId: trackerId,
          platform: platform,
          type: type,
        });
      });
    } else if (platform === 'all' && country !== 'IN') {
      const queue = getQueue();
      let count = 0;
      Object.keys(platformsRegistry).forEach((platform) => {
        const platformHandler = platformsRegistry[platform];
        if (!platformHandler.isPlatformGeoSensitive) {
          count++;
          queue.add(`fetch_${platform}_data`, {
            userEmail: userEmail,
            userId: userId,
            gmailAccountId: gmailAccountId,
            trackerId: trackerId,
            platform: platform,
          });
        }
      });
      await GmailAccount.updateOne({ id: gmailAccountId }, { pendingJobCount: count });
    } else if (platform in platformsRegistry) {
      const platformHandler = platformsRegistry[platform];
      await platformHandler.executeBatches(gmailAccountId);
    } else {
      logger.info(`Platform ${platform} not supported.`);
    }
  // } else if (type == JOB_TYPES.ASSISTANT) {
  //   const handler = await Agent.getInstance();
  //   await handler.invoke(job.data.message, userId, job.data.timezone,trackerId);
  } else {
    logger.info(`Job ${type} not supported.`);
  }
}

export async function handleState(id: string, state: string, payload: object, trackerId?: string) {
  const jobEvent = new JobStore({
    jobId: id,
    jobState: state,
    payload: payload,
    createdAt: new Date(),
    trackerId: trackerId,
  });
  try {
    jobEvent.save();
  } catch (err) {
    logger.info(`error occured while adding job state :${err}`);
  }
}
