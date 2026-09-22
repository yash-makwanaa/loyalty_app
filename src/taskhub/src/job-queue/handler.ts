import { Job } from 'bullmq';
import { logger } from '@cashoco/shared';
import { JobStore } from './models';
import { AlertHandler } from '../services';
import { JOB_TYPES } from '../utils/constants';
import { AlertDispatcher, ReminderDispatcher } from '../dispatchers';

export async function jobHandler(job: Job): Promise<void> {
  const userId = job.data.userId;
  const trackerId = job.data.trackerId;
  if (job.name == JOB_TYPES.ALERT) {
    const handler = new AlertHandler();
    await handler.handlePriceAlerts();
  }
  //  else if (job.name == JOB_TYPES.ASSISTANT) {
  //   const handler = await Agent.getInstance();
  //   await handler.invoke(job.data.message, userId, job.data.timezone, trackerId);
  // } 
  else if (job.name == JOB_TYPES.EXECUTE_ALERT) {
    const handler = new AlertDispatcher();
    await handler.execute(job.data.userAlert);
  } else if (job.name == JOB_TYPES.EXECUTE_REMINDER) {
    const handler = new ReminderDispatcher();
    await handler.execute(job.data.reminderId);
  } else {
    logger.info(`Job ${job.data.type} not supported.`);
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
