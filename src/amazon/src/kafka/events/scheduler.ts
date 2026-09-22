import { IEvent, KafkaProducer, logger, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';

const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');

const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static consume_amazon_timer_exceeded(message: IEvent) {
    const userId = message.data.user_id;
    const trackerId = message.data.tracker_id;
    const kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.AMAZON_CONNECTION].produce_amazon_timer_exceeded(),
      data: {
        account: message.data.account,
        userId,
        trackerId,
      },
    };
    kafkaProducer.sendMessage(TOPICS.AMAZON_CONNECTION, kafkaEvent);
  }
}

export default Scheduler;
