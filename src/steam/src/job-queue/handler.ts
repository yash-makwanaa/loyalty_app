import { Job } from 'bullmq';
import { KafkaProducer, logger } from '@cashoco/shared';
import { JobStore } from './models';
import { SteamDataHandler, UserData } from '../utils';

export async function jobHandler(job: Job): Promise<void> {
  const userId = job.data.userId;
  const trackerId = job.data.trackerId;
  const account = job.data.steamAccountId;
  const steamId = job.data.steamId
  const userData: UserData = {
    userId,
    account,
    steamId
  };
  const steamDataHandler = new SteamDataHandler()
  await steamDataHandler.processData(userData)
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
