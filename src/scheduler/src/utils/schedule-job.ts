import { logger } from '@cashoco/shared';
import { getQueue } from '../job-queue/queue';
import { randomUUID } from 'crypto';
import { Schedule } from '../models/schedule';
import { JOB_TYPES } from './constants';

export interface IScheduleJobData {
  jobData: object;
  milliseconds: number;
  userId: string;
  platform: string;
  accountId: string;
}
export async function scheduleJob(data: IScheduleJobData) {
  const queue = getQueue();
  const jobId = randomUUID();
  const job = await queue.add(
    JOB_TYPES.TIMER_EXCEEDED,
    { ...data.jobData },
    { delay: data.milliseconds, jobId: jobId },
  );
  try {
    const schedule = new Schedule({
      userId: data.userId,
      platform: data.platform,
      account: data.accountId,
      metadata: { ...data.jobData },
      status: 'scheduled',
      jobId: job.id,
      createdAt: new Date(),
    });
    await schedule.save();
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new Error('Error while removing job');
  }
}
