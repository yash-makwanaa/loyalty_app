import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import {
  firebaseSubscribeTopic,
  firebaseUnsubscribeTopic,
} from '../../firebase/messaging';

@registerTopic(TOPICS.USER)
class User {
  static async consume_user_enable_notification(message: IEvent) {
    if (message.data.fcm_token && message.data.user_id) {
      await firebaseSubscribeTopic([message.data.fcm_token], message.data.user_id);
    } else {
      logger.info(`FCMToken or uuid is not recieved`);
    }
  }


  static async consume_user_sign_out(message: IEvent) {
    if (message.data.fcm_token && message.data.user_id) {
      await firebaseUnsubscribeTopic([message.data.fcm_token], message.data.user_id);
    } else {
      logger.info(`FCMToken or uuid is not recieved`);
    }
  }

  static consume_user_profile_deleted(message: IEvent) {
    if (message.data.fcm_tokens.length > 0 && message.data.user_id) {
      firebaseUnsubscribeTopic(message.data.fcm_tokens, message.data.user_id);
    } else {
      logger.info(`FCMToken or uuid is not recieved`);
    }
  }
}

export default User;
