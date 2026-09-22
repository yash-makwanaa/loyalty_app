import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { addToEventStore } from '../../utils';

@registerTopic(TOPICS.AMAZON_CONNECTION)
class AmazonConnection {
  static produce_amazon_connected() {
    return 'AMAZON_CONNECTED';
  }

  static consume_amazon_connected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_amazon_disconnected() {
    return 'AMAZON_DISCONNECTED';
  }

  static consume_amazon_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_amazon_timer_exceeded() {
    return 'AMAZON_TIMER_EXCEEDED';
  }

  static produce_records_added() {
    return "RECORDS_ADDED"  
  }

  static consume_records_added(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_scrape_started(message: IEvent) {
    return "SCRAPE_STARTED"  
  }

  static consume_scrape_started(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_scrape_ended(message: IEvent) {
    return "SCRAPE_ENDED"  
  }

  static consume_scrape_ended(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }
}

export default AmazonConnection;
