import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { addToEventStore } from '../../services';

@registerTopic(TOPICS.TWITTER_CONNECTION)
class TwitterConnection {
  static produce_twitter_connected() {
    return 'TWITTER_CONNECTED';
  }

  static consume_twitter_connected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_twitter_disconnected() {
    return 'TWITTER_DISCONNECTED';
  }

  static consume_twitter_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_user_quest_action_inprogress(){
    return 'USER_QUEST_ACTION_INPROGRESS'
  }
  
  static consume_user_quest_action_inprogress(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }
  static produce_user_quest_action_failed(){
    return 'USER_QUEST_ACTION_FAILED'
  }
  
  static consume_user_quest_action_failed(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_user_quest_action_completed(){
    return 'USER_QUEST_ACTION_COMPLETED'
  }

  static consume_user_quest_action_completed(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }
}

export default TwitterConnection;
