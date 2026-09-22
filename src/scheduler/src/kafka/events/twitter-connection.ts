import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { Schedule } from '../../models/schedule';
import { getQueue } from '../../job-queue/queue';
import { JOB_TYPES } from '../../utils';

@registerTopic(TOPICS.TWITTER_CONNECTION)
class TwitterConnection {
  static async consume_twitter_next_sync(message: IEvent) {
    const platform = message.data.platform;
    const userId = message.data.user_id;
    const account = message.data.account;
    const nextSync = new Date(message.data.next_sync);
    const currentDate = new Date();
    const differenceInMilliseconds = nextSync.getTime() - currentDate.getTime();
    const queue = getQueue();
    const job = await queue.add(
      JOB_TYPES.TIMER_EXCEEDED,
      { ...message.data },
      { delay: differenceInMilliseconds },
    );
    try {
      const schedule = new Schedule({
        userId: userId,
        platform: platform,
        account: account,
        metadata: { ...message.data },
        status: 'scheduled',
        jobId: job.id,
        createdAt: new Date(),
      });
      await schedule.save();
    } catch (error) {
      logger.info(`error while adding scheduler data ${error}`);
    }
  }
  static async consume_twitter_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const account = message.data.twitter_account_id;
    const queue = getQueue();
    try {
      const schedules = await Schedule.find({
        userId,
        account,
        platform: 'twitter',
        status: 'scheduled',
      });
      await Schedule.updateMany(
        { userId, account, platform: 'twitter', status: 'scheduled' },
        { status: 'cancelled' },
      );
      for (const schedule of schedules) {
        const job = await queue.getJob(schedule?.jobId);
        await job?.remove();
      }
    } catch (error) {
      logger.info(`error while removing jon from queue ${error}`);
    }
  }
}

export default TwitterConnection;
