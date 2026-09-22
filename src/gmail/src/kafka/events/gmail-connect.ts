import { IEvent, registerTopic, KafkaProducer, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { getQueue } from '../../job-queue/queue';
import { addToEventStore } from '../../services';
import { JOB_TYPES } from '../../utils/constants';

@registerTopic(TOPICS.GMAIL_CONNECTION)
class GmailConnection {
  static produce_gmail_connected() {
    return 'GMAIL_CONNECTED';
  }

  static consume_gmail_connected(message: IEvent) {
    const userEmail = message.data.user_email;
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    const gmailAccountId = message.data.account;
    const country = message.data.country;
    const queue = getQueue();
    queue.add('fetch_all_data', {
      userEmail: userEmail,
      userId: userId,
      gmailAccountId: gmailAccountId,
      trackerId: trackerId,
      country: country,
      platform: 'all',
      type: JOB_TYPES.SCRAPER,
    });
    addToEventStore(message.event_type, userId, message.data, trackerId);

    const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
    const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);
    const kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.GMAIL_CONNECTION].produce_scrape_started(),
      data: {
        userId,
        userEmail,
        gmailAccountId,
        trackerId,
      },
    };
    kafkaProducer.sendMessage(TOPICS.GMAIL_CONNECTION, kafkaEvent);
  }

  static produce_gmail_next_sync() {
    return 'GMAIL_NEXT_SYNC';
  }

  static produce_gmail_disconnected() {
    return 'GMAIL_DISCONNECTED';
  }

  static consume_gmail_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_scrape_started() {
    return 'SCRAPE_STARTED';
  }

  static consume_scrape_started(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_scrape_ended() {
    return 'SCRAPE_ENDED';
  }

  static consume_scrape_ended(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_records_added(platform: string) {
    return `${platform.toUpperCase()}_RECORDS_ADDED`;
  }

  static consume_swiggy_records_added(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static consume_zomato_records_added(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static consume_applestore_records_added(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static consume_myntra_records_added(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static consume_playstore_records_added(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }
}

export default GmailConnection;
