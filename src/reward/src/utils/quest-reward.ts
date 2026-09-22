import { logger } from '@cashoco/shared';
import { RewardCreditEvent, UserAccountReward } from '../models';
import REWARDEVENTS from './reward-events';

export interface IQuestRewardData {
  userId: string;
  platform: string;
  rewardPoints: string;
  account: string;
  trackerId: string;
}

export const questReward = async (rewardData: IQuestRewardData) => {
  const filter = { accountId: rewardData.account };
  const currenDate = new Date();
  const update = {
    $inc: {
      rewardPoints: rewardData.rewardPoints,
    },
    $set: {
      updatedAt: currenDate,
    },
  };
  const options = {
    new: true,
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
  const rewardCreditEvent = new RewardCreditEvent({
    userId: rewardData.userId,
    connection: rewardData.platform,
    connectionAccountId: rewardData.account,
    rewardPoints: rewardData.rewardPoints,
    rewardType: REWARDEVENTS.QUEST_BONUS,
    createdAt: currenDate,
    trackerId: rewardData.trackerId,
  });
  try {
    rewardCreditEvent.save();
  } catch (error) {
    throw new Error('Error while saving reward credit');
  }
};
