import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { IScheduleJobData, IUndoJobData, scheduleJob, undoJob } from '../../utils';

@registerTopic(TOPICS.FLIPKART_CONNECTION)
class FlipkartConnection {
  static async consume_flipkart_connected(message: IEvent) {
    const platform = message.data.platform;
    const userId = message.data.user_id;
    const account = message.data.account;
    const nextSync = new Date(message.data.next_sync);
    const currentDate = new Date();
    const differenceInMilliseconds = nextSync.getTime() - currentDate.getTime();
    const data: IScheduleJobData = {
      userId: userId,
      accountId: account,
      jobData: message.data,
      platform: platform,
      milliseconds: differenceInMilliseconds,
    };
    try {
      await scheduleJob(data);
    } catch (error) {
      logger.info(`Error while scheduling job`);
    }
  }
  static async consume_flipkart_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const account = message.data.flipkart_account_id;
    const data: IUndoJobData = {
      userId: userId,
      platform: 'flipkart',
      accountId: account,
    };
    try {
      await undoJob(data);
    } catch (error) {
      logger.error(`Error while removing job`);
    }
  }
}

export default FlipkartConnection;
