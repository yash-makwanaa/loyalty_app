import { IEvent, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { getQueue } from '../../job-queue/queue';

@registerTopic(TOPICS.TASK_HUB)
class TashHub {
  static async consume_trigger_alert(message: IEvent) {
    const alerts = message.data.alerts;
    const trackerId = message.data.tracker_id;
    const eventType = topicsRegistry[TOPICS.WEB3].produce_alert_result();
    const queue = getQueue();
    for (const alert of alerts) {
      queue.add('trigger_alert', {
        userId: alert.user_id,
        eventType: eventType,
        topic: TOPICS.WEB3,
        alertId: alert.id,
        trackerId: trackerId,
        sysGen: true,
        message: alert.user_message,
      });
    }
  }
}

export default TashHub;
