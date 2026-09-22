import { logger } from '@cashoco/shared';
import { getQueue } from '../job-queue/queue';
import { Schedule } from '../models/schedule';

export interface IUndoJobData {
  userId: string;
  accountId: string;
  platform: string;
}
export async function undoJob(data: IUndoJobData) {
  const queue = getQueue();
  try {
    const schedules = await Schedule.find({
      userId: data.userId,
      account: data.accountId,
      platform: data.platform,
      status: 'scheduled',
    });
    await Schedule.updateMany(
      {
        userId: data.userId,
        account: data.accountId,
        platform: data.platform,
        status: 'scheduled',
      },
      { status: 'cancelled' },
    );
    for (const schedule of schedules) {
      const job = await queue.getJob(schedule?.jobId);
      await job?.remove();
    }
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new Error('Error while removing job ');
  }
}
