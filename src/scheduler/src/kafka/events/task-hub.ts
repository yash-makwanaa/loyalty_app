import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { Schedule } from '../../models/schedule';
import { getQueue } from '../../job-queue/queue';
import { JOB_TYPES } from '../../utils';

@registerTopic(TOPICS.TASK_HUB)
class TaskHub {
  static async consume_add_reminder(message: IEvent) {
    const userId = message.data.user_id;
    const account = message.data.account_id;
    const jobId = message.data.reminder_id;
    const repeatPattern = message.data.repeat_pattern;
    const max_iterations = message.data.max_iterations;
    const queue = getQueue();
    const job = await queue.add(
      JOB_TYPES.REMINDER,
      { ...message.data },
      {
        repeat: {
          pattern: repeatPattern,
          ...(max_iterations !== -1 && { limit: max_iterations }),
        },
        jobId: jobId,
      },
    );
    try {
      const schedule = new Schedule({
        userId: userId,
        platform: 'reminder',
        account: account,
        metadata: { ...message.data, repeatKey: job.repeatJobKey },
        status: 'scheduled',
        jobId: jobId,
        createdAt: new Date(),
      });
      await schedule.save();
    } catch (error) {
      logger.info(`error while adding scheduler data ${error}`);
    }
  }
  static async consume_delete_reminder(message: IEvent) {
    const jobId = message.data.reminder_id;
    const queue = getQueue();
    try {
      const job = await Schedule.findOneAndUpdate(
        { jobId: jobId },
        { status: 'cancelled' },
        { new: true },
      );
      const { repeatKey } = job?.metadata as any;
      await queue.removeRepeatableByKey(repeatKey);
    } catch (error) {
      logger.error(`Error while removing job ${error}`);
    }
  }
}

export default TaskHub;
