import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { Connection, connections } from 'mongoose';
import { Web3AuthClient } from '../../services';

@registerTopic(TOPICS.USER)
class User {
  static async consume_user_profile_deleted(message: IEvent) {
    const userId = message.data.user_id;
    const connection: Connection = connections[0];
    if (connection.readyState === 1) {
      const collections = connection.collections;
      for (const collectionName in collections) {
        if (Object.prototype.hasOwnProperty.call(collections, collectionName)) {
          const collection = collections[collectionName];
          try {
            const result = await collection.deleteMany({ userId: userId });
            logger.info(
              `Deleted ${result.deletedCount} documents from collection ${collectionName}`,
            );
          } catch (error) {
            logger.error(`Error deleting documents from collection ${collectionName}:`, error);
          }
        }
      }
    }
  }
  static async consume_user_registered(message: IEvent) {
    try {
      const userId = message.data.user_id;
      const idToken = message.data.id_token;
      const phoneNumber = message.data.phone_number;
      const authClient = new Web3AuthClient();
      await authClient.verifyIdToken(idToken, phoneNumber, userId);
    } catch (error) {
      logger.error(JSON.stringify(error));
      logger.error('Error creating wallet');
    }
  }
}

export default User;
