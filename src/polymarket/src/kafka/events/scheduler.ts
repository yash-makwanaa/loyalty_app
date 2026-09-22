import { IEvent, KafkaProducer, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { getQueue } from '../../job-queue/queue';
import { JOB_TYPES } from '../../utils/constants';

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static async consume_prediction_market_analysis(message: IEvent) {
    const queue = getQueue();
    queue.add(JOB_TYPES.PREDICTION_MARKET_ANALYSIS, {
      log: 'scheduler',
    });
  }
}

export default Scheduler;
