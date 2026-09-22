import { IEvent, registerTopic, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../config';
import { getQueue } from '../../job-queue/queue';
import { JOB_TYPES } from '../../utils';

@registerTopic(TOPICS.INSIGHT_HUB)
class InsightHub {
  static async consume_begin_token_extraction(message: IEvent) {
    const {
      user_id,
      id,
      token_name,
      token_ticker,
      token_address,
      chain,
      metadata,
      tracker_id,
      token_signal,
    } = message.data;
    const queue = getQueue();
    queue.add(JOB_TYPES.BEGIN_TOKEN_EXTRACTION, {
      userId: user_id,
      id: id,
      tokenSignal: token_signal,
      tokenName: token_name,
      tokenTicker: token_ticker,
      tokenAddress: token_address,
      chain: chain,
      metadata: metadata,
      trackerId: tracker_id,
    });
  }
}

export default InsightHub;
