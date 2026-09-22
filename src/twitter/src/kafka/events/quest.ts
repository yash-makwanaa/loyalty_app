import { IEvent, KafkaProducer, logger, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import CONSTANTS from '../../utils/constant';
import { TwitterService } from '../../services';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);
const twitterClient = new TwitterService();

@registerTopic(TOPICS.QUEST)
class Quest {
  static async consume_user_quest_action_started(message: IEvent) {
    const userId = message.data.user_id;
    const platform = message.data.platform;
    const action = message.data.action;
    const target = message.data.target;
    if (platform && platform == CONSTANTS.PLATFORM_NAME) {
      let kafkaEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.TWITTER_CONNECTION].produce_user_quest_action_inprogress(),
        data: {
          ...message.data,
        },
      };
      kafkaProducer.sendMessage(TOPICS.TWITTER_CONNECTION, kafkaEvent);
      try {
        const actionName = action.split(':')
        const method = twitterClient[actionName[1] as keyof TwitterService] as (...args: any[]) => any;
        let res;
        if (typeof method === 'function') {
          res = await method(userId, target);
        }
        let kafkaEvent: IEvent = {
          event_type: topicsRegistry[TOPICS.TWITTER_CONNECTION].produce_user_quest_action_completed(),
          data: {
            ...res,
            ...message.data,
          },
        };
        kafkaProducer.sendMessage(TOPICS.TWITTER_CONNECTION, kafkaEvent);
      } catch (error) {
        let kafkaEvent: IEvent = {
          event_type: topicsRegistry[TOPICS.TWITTER_CONNECTION].produce_user_quest_action_failed(),
          data: {
            ...message.data,
          },
        };
        kafkaProducer.sendMessage(TOPICS.TWITTER_CONNECTION, kafkaEvent);
      }
    }
  }
}

export default Quest;
