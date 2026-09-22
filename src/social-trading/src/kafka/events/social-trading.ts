import { registerTopic } from '@cashoco/shared';
import TOPICS from '../config';

@registerTopic(TOPICS.SOCIAL_TRADING)
class SocialTrading {
  static produce_group_created() {
    return 'GROUP_CREATED';
  }

  static produce_group_joined() {
    return 'GROUP_JOINED';
  }

  static produce_group_left() {
    return 'GROUP_LEFT';
  }

  static produce_group_deleted() {
    return 'GROUP_DELETED';
  }
}

export default SocialTrading;

