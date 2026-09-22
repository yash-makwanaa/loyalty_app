import { registerTopic } from '@cashoco/shared';
import TOPICS from '../config';

@registerTopic(TOPICS.SOCIAL_TRADING)
class SocialTrading {
  static produce_order_placed() {
    return 'ORDER_PLACED';
  }

  static produce_order_filled() {
    return 'ORDER_FILLED';
  }

  static produce_position_closed() {
    return 'POSITION_CLOSED';
  }
}

export default SocialTrading;

