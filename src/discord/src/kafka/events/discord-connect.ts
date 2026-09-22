import { IEvent, KafkaProducer, logger, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { addToEventStore } from '../../services';
import { getQueue } from '../../job-queue/queue';

@registerTopic(TOPICS.DISCORD_CONNECTION)
class DiscordConnection {
  static produce_discord_connected() {
    return 'DISCORD_CONNECTED';
  }

  static consume_discord_connected(message: IEvent) {
    const userId = message.data.user_id;
    const account = message.data.account;
    const trackerId = message.data.tracker_id;
    const queue = getQueue();

    queue.add('fetch_data', {
      userId: userId,
      discordAccountId: account,
      trackerId: trackerId,
    });

    addToEventStore(message.event_type, userId, message.data, trackerId);
    const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
    const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);
    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.DISCORD_CONNECTION].produce_scrape_started(),
      data: {
        userId,
        userEmail: message.data.discord_user_email,
        discordAccountId: account,
        trackerId,
      },
    };

    kafkaProducer.sendMessage(TOPICS.DISCORD_CONNECTION, kafkaEvent);
  }

  static produce_discord_disconnected() {
    return 'DISCORD_DISCONNECTED';
  }

  static consume_discord_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_records_added() {
    return 'RECORDS_ADDED';
  }

  static consume_records_added(message: IEvent) {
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
}

export default DiscordConnection;
