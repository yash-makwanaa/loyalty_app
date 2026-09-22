import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { firebaseSendNotification } from '../../firebase/messaging';
import { ACTION_TYPES, ACTIONS, PLATFORMS } from '../../utils';

@registerTopic(TOPICS.TAKEOUT)
class Takeout {
  static async consume_takeout_timer_exceeded(message: IEvent) {
    if (message.data.user_id) {
      const notificationContent = {
        notification: {
          title: 'Sync Takeout Connection',
          body: 'Go to view page of Takeout and click on SYNC button',
        },
        data: {
          platformKey: PLATFORMS.TAKEOUT,
          actionType: ACTION_TYPES.REDIRECT,
          action: ACTIONS.MY_DATA,
        },
        topic: message.data.user_id,
      };
      await firebaseSendNotification(notificationContent);
    } else {
      logger.info(`uuid not recieved for sending notification`);
    }
  }
  static async consume_takeout_job_failed(message: IEvent) {
    if (message.data.user_id) {
      const notificationContent = {
        notification: {
          title: 'Takeout Connection sync failed try again',
          body: 'Go to view page of Takeout and click on SYNC button',
        },
        data: {
          platformKey: PLATFORMS.TAKEOUT,
          actionType: ACTION_TYPES.REDIRECT,
          action: ACTIONS.MY_DATA,
        },
        topic: message.data.user_id,
      };
      await firebaseSendNotification(notificationContent);
    } else {
      logger.info(`uuid not recieved for sending notification`);
    }
  }
}

export default Takeout;
