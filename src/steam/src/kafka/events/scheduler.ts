import { IEvent, KafkaProducer, logger, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static consume_steam_timer_exceeded(message: IEvent) {
    const userId = message.data.user_id;
    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.STEAM_CONNECTION].produce_steam_timer_exceeded(),
      data: {
        account: message.data.account,
        userId,
      },
    };
    kafkaProducer.sendMessage(TOPICS.STEAM_CONNECTION, kafkaEvent);
  }
}

export default Scheduler;
