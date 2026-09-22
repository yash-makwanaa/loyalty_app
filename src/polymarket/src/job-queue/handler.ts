import { Job } from 'bullmq';
import { logger } from '@cashoco/shared';
import { JobStore } from './models';
import { JOB_TYPES } from '../utils/constants';
import { MarketAnalysis } from '../tasks';

export async function jobHandler(job: Job): Promise<void> {
  if (job.name == JOB_TYPES.PREDICTION_MARKET_ANALYSIS) {
    logger.info(`Prediction Market Analysis from ${job.data.log}`);
    const marketAnalysis = new MarketAnalysis();
    await marketAnalysis.run();
  } else {
    logger.info(`job type ${job.name} not supported.`);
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
