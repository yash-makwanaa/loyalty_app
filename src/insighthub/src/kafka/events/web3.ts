import { getQueue } from '../../job-queue/queue';
import { TokenInsight } from '../../models';
import { TOKEN_INSIGHT_STATUS } from '../../models/token-insight';
import { REPORT_FORMATS } from '../../tasks';
import { JOB_TYPES } from '../../utils/constants';
import TOPICS from '../config';
import { IEvent, registerTopic } from '@cashoco/shared';

@registerTopic(TOPICS.WEB3)
class Web3 {
  static consume_token_extraction_success(message: IEvent) {
    const queue = getQueue();
    if (message.data.token_signal) {
      queue.add(JOB_TYPES.CREATE_TOKEN_SIGNAL, {
        ...message.data,
      });
    } else {
      queue.add(JOB_TYPES.CREATE_TOKEN_INSIGHT, {
        ...message.data,
        trackerId: message.data.tracker_id,
        format: REPORT_FORMATS.JSON,
      });
      queue.add(JOB_TYPES.CREATE_TOKEN_INSIGHT, {
        ...message.data,
        trackerId: message.data.tracker_id,
        format: REPORT_FORMATS.PODCAST,
      });
    }
  }
  static async consume_token_extraction_failed(message: IEvent) {
    await TokenInsight.findOneAndUpdate(
      { id: message.data.id },
      { status: TOKEN_INSIGHT_STATUS.FAILED },
    );
  }
}

export default Web3;
