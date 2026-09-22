import { registerTopic } from '@cashoco/shared';
import TOPICS from '../config';

@registerTopic(TOPICS.INSIGHT_HUB)
class InsightHub {
  static produce_begin_token_extraction() {
    return 'BEGIN_TOKEN_EXTRACTION';
  }
}

export default InsightHub;
