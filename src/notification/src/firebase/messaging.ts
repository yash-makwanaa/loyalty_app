import admin from './initialize';
import { logger } from '@cashoco/shared';
import { NotificationContent } from './interfaces/notificationContent';

// Subscribe the devices corresponding to the registration tokens to the topic.
export const firebaseSubscribeTopic = async (FCMTokens: string[], topic: string): Promise<void> => {
  try {
    const response = await admin.messaging().subscribeToTopic(FCMTokens, topic);
    if (response.errors.length > 0) {
      throw new Error(`${response.failureCount} of ${response.successCount + response.failureCount} 
          failed due to:${JSON.stringify(response.errors)}`);
    } else {
      logger.info(`Successfully subscribed to topic: ${JSON.stringify(response)}`);
    }
  } catch (error: any) {
    logger.error(`Error subscribing to topic: ${JSON.stringify(error.message)}`);
  }
};

export const firebaseSendNotification = async (
  notification: NotificationContent,
): Promise<void> => {
  // Send a notification to devices subscribed to the provided topic.
  try {
    const response = await admin.messaging().send(notification);
    logger.info(`Successfully sent notification: ${JSON.stringify(response)}`);
  } catch (error) {
    logger.error(`Error sending message: ${error}`);
  }
};

export const firebaseUnsubscribeTopic = async (
  FCMTokens: string[],
  topic: string,
): Promise<void> => {
  try {
    const response = await admin.messaging().unsubscribeFromTopic(FCMTokens, topic);
    if (response.errors.length > 0) {
      throw Error(`${response.failureCount} of ${response.successCount + response.failureCount}
          failed due to:${JSON.stringify(response.errors)}`);
    } else {
      logger.info(`Successfully unsubscribed to topic: ${JSON.stringify(response)}`);
    }
  } catch (error: any) {
    logger.error(`Error unsubscribing to topic: ${JSON.stringify(error.message)}`);
  }
};
