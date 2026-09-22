import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { IScheduleJobData, scheduleJob } from '../../utils';

@registerTopic(TOPICS.TAKEOUT)
class Takeout {
  static async consume_takeout_in_process(message: IEvent) {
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
}
export default Takeout;
