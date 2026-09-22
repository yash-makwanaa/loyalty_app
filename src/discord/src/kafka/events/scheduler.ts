import { IEvent, KafkaProducer, logger, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { getQueue } from '../../job-queue/queue';
import { DiscordAccount } from '../../models';

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static async consume_discord_timer_exceeded(message: IEvent) {
    const userId = message.data.user_id;
    const discordAccountId = message.data.account;
    const trackerId = message.data.tracker_id;
    await DiscordAccount.updateOne({ id: discordAccountId }, { pendingJobCount: 1 , lastSync: new Date()});
    const queue = getQueue();
    const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
    const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);
    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.DISCORD_CONNECTION].produce_scrape_started(),
      data: {
        userId,
        userEmail: message.data.discord_user_email,
        discordAccountId: discordAccountId,
        trackerId,
      },
    };

    kafkaProducer.sendMessage(TOPICS.DISCORD_CONNECTION, kafkaEvent);
    queue.add('fetch_data', {
      userId: userId,
      discordAccountId: discordAccountId,
      trackerId: trackerId,
    });
  }
}

export default Scheduler;
