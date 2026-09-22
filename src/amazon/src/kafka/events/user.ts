import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { Connection , connections } from 'mongoose';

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
}

export default User;
