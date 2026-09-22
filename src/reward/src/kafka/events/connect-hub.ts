import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { IRewardCreditEvent, RewardCreditEvent, UserAccountReward } from '../../models';
import { randomUUID } from 'crypto';
import REWARDEVENTS from '../../utils/reward-events';

@registerTopic(TOPICS.CONNECT_HUB)
class ConnectHub {
  static async consume_credit_active_bonus(message: IEvent) {
    const updateData = message.data.update_data;
    const trackerId = message.data.tracker_id;
    let rewardCreditBatch: IRewardCreditEvent[] = [];
    let bulkWriteOperations = [];
    for (let userData of updateData) {
      const currentDate = new Date();
      const accountId = userData.account_id;
      const filter = { accountId: accountId, rewardType: userData.connection };
      const update = {
        $inc: {
          rewardPoints: userData.points,
        },
      };
      bulkWriteOperations.push({
        updateOne: {
          filter: filter,
          update: update,
        },
      });
      rewardCreditBatch.push({
        id: randomUUID(),
        userId: userData.user_id,
        connection: userData.connection,
        connectionAccountId: accountId,
        rewardPoints: userData.points,
        rewardType: REWARDEVENTS.ACTIVE_BONUS,
        createdAt: currentDate,
        trackerId: trackerId,
      });
    }
    try {
      await UserAccountReward.bulkWrite(bulkWriteOperations, { ordered: false });
    } catch (error) {
      throw new Error('Error while saving user rewards');
    }
    try {
      await RewardCreditEvent.insertMany(rewardCreditBatch, { ordered: false });
    } catch (error) {
      throw new Error('Error while saving reward credit');
    }
  }
}
export default ConnectHub;
