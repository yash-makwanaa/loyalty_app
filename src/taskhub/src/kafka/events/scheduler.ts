import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { getQueue } from '../../job-queue/queue';
import { JOB_TYPES } from '../../utils/constants';

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static async consume_invoke_reminder(message: IEvent) {
    const reminderId = message.data.reminder_id;
    const userId = message.data.user_id;
    const queue = getQueue();
    queue.add(JOB_TYPES.EXECUTE_REMINDER, { reminderId: reminderId, userId: userId });
  }
  static async consume_check_alert(message: IEvent) {
    const queue = getQueue();
    queue.add(JOB_TYPES.ALERT, {});
  }
}

export default Scheduler;
