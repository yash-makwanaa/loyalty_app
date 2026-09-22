import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { Schedule } from '../../models/schedule';
import { getQueue } from '../../job-queue/queue';
import { randomUUID } from 'crypto';
import { JOB_TYPES } from '../../utils';

@registerTopic(TOPICS.GMAIL_CONNECTION)
class GmailConnection {
  static async consume_gmail_connected(message: IEvent) {
    const platform = message.data.platform;
    const userId = message.data.user_id;
    const account = message.data.account;
    const queue = getQueue();
    const jobId = randomUUID();
    const job = await queue.add(
      JOB_TYPES.TIMER_EXCEEDED,
      { ...message.data, isPlatformJobRepeatable: true },
      {
        repeat: {
          every: 30 * 24 * 60 * 60 * 1000,
        },
        jobId: jobId,
      },
    );
    try {
      const schedule = new Schedule({
        userId: userId,
        platform: platform,
        account: account,
        metadata: { ...message.data },
        status: 'scheduled',
        jobId: job.repeatJobKey,
        createdAt: new Date(),
      });
      await schedule.save();
    } catch (error) {
      logger.info(`error while adding scheduler data ${error}`);
    }
  }
  static async consume_gmail_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const account = message.data.gmail_account_id;
    const queue = getQueue();
    try {
      const schedules = await Schedule.find({
        userId,
        account,
        platform: 'gmail',
        status: 'scheduled',
      });
      await Schedule.updateMany(
        { userId, account, platform: 'gmail', status: 'scheduled' },
        { status: 'cancelled' },
      );
      for (const schedule of schedules) {
        const removed = await queue.removeRepeatableByKey(schedule?.jobId as string);
        if (!removed) {
          logger.info(`error while removing job from queue`);
        }
      }
    } catch (error) {
      logger.info(`error while removing job from queue ${error}`);
    }
  }

  static async consume_delete_reminder(message: IEvent) {
    const jobId = message.data.reminder_id;
    const queue = getQueue();
    try {
      await Schedule.updateMany({ jobId: jobId }, { status: 'cancelled' });
      const job = await queue.getJob(jobId);
      await job?.remove();
    } catch (error) {
      logger.error(`Error while removing job`);
    }
  }
}

export default GmailConnection;
