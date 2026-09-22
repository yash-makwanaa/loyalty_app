import { logger } from '@cashoco/shared';
import { RewardCreditEvent, UserAccountReward } from '../models';
import REWARDEVENTS from './reward-events';


export interface IDisconnectData {
  lastActivated: Date;
  lastDeactivated: Date;
  activeBonus: number;
  accountId: string;
  trackerId: string;
  platform: string;
  userId: string;
}
export const settleDisconnect = async (disconnectData: IDisconnectData) => {
  let secondsActive;
  if (
    disconnectData.lastActivated.getDate() === disconnectData.lastDeactivated.getDate() &&
    disconnectData.lastActivated.getMonth() === disconnectData.lastDeactivated.getMonth() &&
    disconnectData.lastActivated.getFullYear() === disconnectData.lastDeactivated.getFullYear()
  ) {
    secondsActive =
      (disconnectData.lastDeactivated.getTime() - disconnectData.lastActivated.getTime()) / 1000;
  } else {
    const currentInitialDate = new Date(disconnectData.lastDeactivated);
    currentInitialDate.setHours(0, 0, 0, 0);
    secondsActive =
      (disconnectData.lastDeactivated.getTime() - currentInitialDate.getTime()) / 1000;
  }
  const points: number = parseFloat(
    (disconnectData.activeBonus * (secondsActive / 86400)).toFixed(2),
  );
  const filter = { accountId: disconnectData.accountId };
  const update = {
    $inc: {
      rewardPoints: points,
    },
    $set: {
      updatedAt: disconnectData.lastDeactivated,
    },
  };
  try {
    await UserAccountReward.findOneAndUpdate(filter, update);
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new Error('Error while saving user rewards');
  }
  const rewardCredit = new RewardCreditEvent({
    userId: disconnectData.userId,
    connection: disconnectData.platform,
    connectionAccountId: disconnectData.accountId,
    rewardPoints: points,
    rewardType: REWARDEVENTS.ACTIVE_BONUS,
    createdAt: disconnectData.lastDeactivated,
    trackerId: disconnectData.trackerId,
  });
  try {
    rewardCredit.save();
  } catch (error) {
    throw new Error('Error while saving reward credit');
  }
};
