import { IEvent, KafkaProducer, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { getQueue } from '../../job-queue/queue';
import { addToEventStore } from '../../services';
import { GmailAccount } from '../../models';
import { platformsRegistry } from '../../platforms';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static async consume_gmail_timer_exceeded(message: IEvent) {
    const userEmail = message.data.user_email;
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    const gmailAccountId = message.data.account;
    const country = message.data.country;
    const queue = getQueue();
    await GmailAccount.updateOne(
      { id: gmailAccountId },
      { pendingJobCount: Object.keys(platformsRegistry).length, lastSync: new Date() },
    );
    queue.add('fetch_all_data', {
      userEmail: userEmail,
      userId: userId,
      gmailAccountId: gmailAccountId,
      trackerId: trackerId,
      country: country,
      platform: 'all',
    });
    addToEventStore(message.event_type, userId, message.data, trackerId);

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
}

export default Scheduler;
