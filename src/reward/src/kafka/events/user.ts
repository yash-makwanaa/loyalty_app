import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import REWARDTYPES from '../../utils/reward-type';
import { RewardCreditEvent, UserAccountReward } from '../../models';
import REWARDEVENTS from '../../utils/reward-events';
import { Connection, connections } from 'mongoose';

@registerTopic(TOPICS.USER)
class User {
  static async consume_user_profile_updated(message: IEvent) {
    const userId = message.data.referrer_user_id;
    const rewardPoints = message.data.reward_points;
    const trackerId = message.data.tracker_id;
    if (userId) {
      const currentDate = new Date();
      const filter = { userId: userId, rewardType: REWARDTYPES.REFERRAL_BONUS };
      const update = {
        $inc: {
          rewardPoints: rewardPoints,
        },
        $set: {
          updatedAt: currentDate,
        },
        $setOnInsert: {
          userId: userId,
          rewardType: REWARDTYPES.REFERRAL_BONUS,
          accountId: userId,
        },
      };
      const options = {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        rawResult: true,
        runValidators: true,
      };
      try {
        await UserAccountReward.findOneAndUpdate(filter, update, options);
      } catch (error) {
        logger.info(JSON.stringify(error));
        throw new Error('Error while saving User referral points');
      }
      const rewardCreditEvent = new RewardCreditEvent({
        userId: userId,
        rewardPoints: rewardPoints,
        rewardType: REWARDEVENTS.REFERRAL_BONUS,
        createdAt: currentDate,
        trackerId: trackerId,
      });
      try {
        rewardCreditEvent.save();
      } catch (error) {
        throw new Error('Error while saving reward credit');
      }
    }
  }
  static async consume_user_profile_deleted(message: IEvent) {
    const userId = message.data.user_id;
    const connection: Connection = connections[0];
    if (connection.readyState === 1) {
      const collections = connection.collections;
      for (let collectionName in collections) {
        if (collections.hasOwnProperty(collectionName)) {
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
