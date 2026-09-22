import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { GmailAccount, EventStore } from '../../models';
import { Connection, connections } from 'mongoose';

@registerTopic(TOPICS.USER)
class User {
  static async consume_user_profile_deleted(message: IEvent) {
    const userId = message.data.user_id;
    const accountDependentModel = ['gmailaccounts', 'eventstores'];
    try {
      const connection: Connection = connections[0];
      if (connection.readyState === 1) {
        const result = await GmailAccount.aggregate([
          {
            $match: { userId: userId },
          },
          {
            $project: {
              _id: 0,
              id: 1,
            },
          },
        ]);
        const accountList: string[] = result.map((value) => value.id.toString());
        const collections = connection.collections;
        for (const collectionName in collections) {
          if (
            Object.prototype.hasOwnProperty.call(collections,collectionName) &&
            !accountDependentModel.includes(collectionName)
          ) {
            const collection = collections[collectionName];
            try {
              const result = await collection.deleteMany({ gmailAccountId: { $in: accountList } });
              logger.info(
                `Deleted ${result.deletedCount} documents from collection ${collectionName} }`,
              );
            } catch (error) {
              logger.error(`Error deleting documents from collection ${collectionName}:`, error);
            }
          }
        }
        const accountResponse = await GmailAccount.deleteMany({ userId: userId });
        logger.info(
          `Deleted ${accountResponse.deletedCount} documents from collection gmailaccounts`,
        );
        const eventResponse = await EventStore.deleteMany({ userId: userId });
        logger.info(`Deleted ${eventResponse.deletedCount} documents from collection eventstores`);
      }
    } catch (error) {
      logger.info(`error while deleting gmail data for user ${userId}`);
    }
  }
}

export default User;
