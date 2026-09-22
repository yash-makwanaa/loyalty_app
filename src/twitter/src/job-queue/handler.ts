import { Job } from 'bullmq';
import { KafkaProducer, logger } from '@cashoco/shared';
import { JobStore } from './models';
import { TwitterDataHandler, UserData } from '../utils';
import { TwitterAccount } from '../models';

export async function jobHandler(job: Job): Promise<void> {
  const userId = job.data.userId;
  const trackerId = job.data.trackerId;
  const account = job.data.twitterAccountId;
  const twitterId = job.data.twitterId
  const userData: UserData = {
    userId,
    account,
    twitterId
  };
  const twitterDataHandler = new TwitterDataHandler()
  await twitterDataHandler.processData(userData)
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
