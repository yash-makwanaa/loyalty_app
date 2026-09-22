import { logger } from '@cashoco/shared';
import { LLMResponse } from '../utils/interfaces';
import { ACTION_TYPES, ACTIONS, PLATFORMS } from '../utils';
import { firebaseSendNotification } from '../firebase/messaging';
import { createTwilioCall } from '../services';

interface SendNotificationParams {
  topic: string;
  title: string;
  message: string;
  phoneNumber: string;
}

export async function sendNotificationAction(
  params: SendNotificationParams,
): Promise<LLMResponse<string, SendNotificationParams>> {
  try {
    const { topic, title, message, phoneNumber } = params;
    logger.info(`Sending notification to user: ${topic}`);
    if (process.env.SHOULD_NOTIFY_VIA_CALL?.toLowerCase() === 'true') {
    await createTwilioCall(phoneNumber, title, message);
    } else {
      const notificationContent = {
        notification: {
          title: title,
          body: message,
        },
        data: {
          platformKey: PLATFORMS.ASSISTANT,
          actionType: ACTION_TYPES.NO_ACTION,
          action: ACTIONS.NO_ACTION,
        },
        topic: topic,
      };
      await firebaseSendNotification(notificationContent);
    }

    return { success: true, result: 'Notification sent successfully', args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error: ${errorMessage}`);
    return { success: false, error: errorMessage, args: params };
  }
}
