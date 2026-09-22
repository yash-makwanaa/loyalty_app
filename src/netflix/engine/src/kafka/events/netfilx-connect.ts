import { IEvent, KafkaProducer, logger, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { addToEventStore } from '../../utils';
import { NetflixAccount, NetflixAccountProfile } from '../../models';
import CONSTANTS from '../../utils/constants';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

@registerTopic(TOPICS.NETFLIX_CONNECTION)
class NetflixConnection {
  static produce_netflix_connected() {
    return 'NETFLIX_CONNECTED';
  }

  static consume_netflix_connected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static produce_netflix_disconnected() {
    return 'NETFLIX_DISCONNECTED';
  }

  static consume_netflix_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }

  static async consume_netflix_job_insights(message: IEvent) {
    const userId = message.data.userId;
    const trackerId = message.data.trackerId;
    const profileId = message.data.profileId;
    const accountId = message.data.accountId;
    const endOfScrape = message.data.endOfScrape;
    const insights = message.data.insights;
    if (insights) {
      try {
        await NetflixAccountProfile.findOneAndUpdate(
          { id: profileId },
          {
            insights: insights,
          },
        );
      } catch (error) {
        logger.error('error while updating user-account-profile');
      }
    }
    let update: any = {
      $inc: { pendingJobCount: -1 },
    };
    if (endOfScrape) {
      const currentDate = new Date();
      const existingAccount = await NetflixAccount.findOne({ id: accountId });
      update = {
        $inc: { pendingJobCount: -1 },
        lastSessionSync: currentDate,
        isActive: true,
        lastActivated: currentDate,
      };
      if (!existingAccount?.lastRewardsUpdated) {
        update = {
          $inc: { pendingJobCount: -1 },
          lastSessionSync: currentDate,
          isActive: true,
          lastRewardsUpdated: currentDate,
          lastActivated: currentDate,
        };
      }
      let nextSyncDate = new Date();
      nextSyncDate.setDate(nextSyncDate.getDate() + CONSTANTS.NEXT_SYNC_IN_DAYS);

      let scrapeEndedEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.NETFLIX_CONNECTION].produce_scrape_ended(),
        data: {
          userId,
          account: accountId,
          nextSync: nextSyncDate.toDateString(),
          lastSync: currentDate.toISOString(),
          trackerId,
        },
      };
      kafkaProducer.sendMessage(TOPICS.NETFLIX_CONNECTION, scrapeEndedEvent);

      let kafkaEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.NETFLIX_CONNECTION].produce_netflix_connected(),
        data: {
          userId,
          account: accountId,
          platform: CONSTANTS.PLATFORM_NAME,
          nextSync: nextSyncDate.toISOString(),
          lastSync: currentDate.toISOString(),
          lastRewardsUpdated: currentDate.toISOString(),
          lastActivated: currentDate.toISOString(),
          trackerId,
          rewardPoints: process.env.NETFLIX_CONNECTION_BONUS ?? 0,
        },
      };
      kafkaProducer.sendMessage(TOPICS.NETFLIX_CONNECTION, kafkaEvent);
    }
    await NetflixAccount.findOneAndUpdate({ id: accountId }, update);
    addToEventStore(message.event_type, userId, message.data, trackerId);
  }
  static produce_netflix_timer_exceeded() {
    return 'NETFLIX_TIMER_EXCEEDED';
  }
  static consume_netflix_job_insights_failed(message: IEvent) {
    const userId = message.data.userId;
    const trackerId = message.data.trackerId;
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

export default NetflixConnection;
