import { IEvent, KafkaProducer, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { getQueue } from '../../job-queue/queue';
import { JOB_TYPES } from '../../utils/constants';
import { SwapTx } from '../../models';
const KAFKA_BROKERS: string[] = process.env.KAFKA_BROKER!.split(',');
const kafkaProducer = KafkaProducer.getInstance(KAFKA_BROKERS);

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static async consume_create_daily_insights(message: IEvent) {
    const queue = getQueue();
    queue.add(JOB_TYPES.CREATE_DAILY_INSIGHTS, {
      log: 'scheduler',
    });
  }
  static async consume_create_cmc_global_metric(message: IEvent) {
    const queue = getQueue();
    queue.add(JOB_TYPES.CREATE_CMC_GLOBAL_METRIC, {
      log: 'scheduler',
    });
  }
  static async consume_create_rss_feed(message: IEvent) {
    const queue = getQueue();
    queue.add(JOB_TYPES.CREATE_RSS_FEED, {
      log: 'scheduler',
    });
  }
  static async consume_generate_token_signals(message: IEvent) {
    let twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = await SwapTx.aggregate([
      {
        $match: {
          createdAt: { $gte: twentyFourHoursAgo },
        },
      },
      {
        $group: {
          _id: {
            tokenName: '$toToken.ticker',
            chain: '$chain',
          },
          uniqueWallets: { $addToSet: '$walletAddress' },
          tokenInfo: { $first: '$toToken' },
        },
      },
      {
        $project: {
          tokenInfo: 1,
          chain: '$_id.chain',
          whales: { $size: '$uniqueWallets' },
          _id: 0,
        },
      },
      {
        $sort: { whales: -1 },
      },
      {
        $limit: 2,
      },
    ]);
    for (const token of result) {
      const kafkaEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.INSIGHT_HUB].produce_begin_token_extraction(),
        data: {
          tokenName: token.tokenInfo.name,
          tokenTicker: token.tokenInfo.ticker,
          tokenAddress: token.tokenInfo.address,
          chain: token.chain,
          tokenSignal: true,
        },
      };
      kafkaProducer.sendMessage(TOPICS.INSIGHT_HUB, kafkaEvent);
    }
  }
}

export default Scheduler;
