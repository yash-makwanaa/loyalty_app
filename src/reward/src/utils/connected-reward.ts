import { logger } from '@cashoco/shared';
import { RewardCreditEvent, UserAccountReward } from '../models';
import REWARDEVENTS from './reward-events';

export interface IConnectedRewardData {
  userId: string;
  platform: string;
  rewardPoints: string;
  account: string;
  updatedAt: Date;
  trackerId: string;
}

export const connectedReward = async (rewardData: IConnectedRewardData) => {
  const filter = { accountId: rewardData.account };
  const update = {
    $setOnInsert: {
      userId: rewardData.userId,
      updatedAt: rewardData.updatedAt,
      rewardPoints: rewardData.rewardPoints,
      rewardType: rewardData.platform,
      accountId: rewardData.account,
    },
  };
  const options = {
    upsert: true,
    new: true,
    setDefaultsOnInsert: true,
    rawResult: true,
    runValidators: true,
  };
  let result: any;
  try {
    result = await UserAccountReward.findOneAndUpdate(filter, update, options);
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new Error('Error while saving user reward');
  }
  try {
    if (!result.lastErrorObject?.updatedExisting) {
      const rewardCreditEvent = new RewardCreditEvent({
        userId: rewardData.userId,
        connection: rewardData.platform,
        connectionAccountId: rewardData.account,
        rewardPoints: rewardData.rewardPoints,
        rewardType: REWARDEVENTS.CONNECTION_BONUS,
        createdAt: rewardData.updatedAt,
        trackerId: rewardData.trackerId,
      });
      rewardCreditEvent.save();
    }
  } catch (error) {
    throw new Error('Error while saving reward credit');
  }
};
