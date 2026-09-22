import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { addToEventStore } from '../../utils';

@registerTopic(TOPICS.FLIPKART_CONNECTION)
class FlipkartConnection {
  static produce_flipkart_connected() {
    return 'FLIPKART_CONNECTED';
  }

  static consume_flipkart_connected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_flipkart_disconnected() {
    return 'FLIPKART_DISCONNECTED';
  }

  static consume_flipkart_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_flipkart_timer_exceeded() {
    return 'FLIPKART_TIMER_EXCEEDED';
  }

  static produce_recordes_added() {
    return 'RECORDS_ADDED';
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

export default FlipkartConnection;
