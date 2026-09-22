import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { addToEventStore } from '../../utils';

@registerTopic(TOPICS.TAKEOUT)
class Takeout {
  static produce_takeout_connected() {
    return 'TAKEOUT_CONNECTED';
  }

  static consume_takeout_connected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_takeout_disconnected() {
    return 'TAKEOUT_DISCONNECTED';
  }

  static consume_takeout_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_takeout_in_process() {
    return 'TAKEOUT_IN_PROCESS';
  }

  static consume_takeout_in_process(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_takeout_timer_exceeded() {
    return 'TAKEOUT_TIMER_EXCEEDED';
  }
  static produce_takeout_job_failed() {
    return 'TAKEOUT_JOB_FAILED';
  }
}

export default Takeout;
