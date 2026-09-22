import TOPICS from '../config';
import { registerTopic } from '@cashoco/shared';

@registerTopic(TOPICS.WEB3)
class Web3 {
  static produce_create_alert() {
    return 'CREATE_ALERT';
  }
  static produce_alert_result() {
    return 'ALERT_RESULT';
  }
  static produce_token_extraction_success() {
    return 'TOKEN_EXTRACTION_SUCCESS';
  }
  static produce_token_extraction_failed() {
    return 'TOKEN_EXTRACTION_FAILED';
  }
  static produce_user_wallet_generated() {
    return 'USER_WALLET_GENERATED';
  }
}

export default Web3;
