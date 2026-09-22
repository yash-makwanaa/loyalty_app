import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { RewardCreditEvent, RewardDebitEvent } from '../../models';

@registerTopic(TOPICS.REWARD)
class Reward {
  static async consume_daily_bonus_credited(message: IEvent) {
    const userId = message.data.user_id;
    const dailyBonus = message.data.reward_points;
    const rewardType = message.data.reward_type;
    const creditedAt = new Date(message.data.created_at);
    const trackerId = message.data.tracker_id;
    const rewardCreditEvent = new RewardCreditEvent({
      userId: userId,
      rewardPoints: +dailyBonus,
      rewardType: rewardType,
      createdAt: creditedAt,
      trackerId: trackerId,
    });
    try {
      rewardCreditEvent.save();
    } catch (error) {
      throw new Error('Error while saving reward credit');
    }
  }
  static produce_daily_bonus_credited() {
    return 'DAILY_BONUS_CREDITED';
  }
  static produce_user_withdrawl() {
    return 'USER_WITHDRAWL';
  }
  static async consume_user_withdrawl(message: IEvent) {
    const userId = message.data.user_id;
    const rewardPoints = message.data.reward_points;
    const userWithdrawlId = message.data.user_withdrawl_id;
    const creditedAt = new Date(message.data.created_at);
    const trackerId = message.data.tracker_id;
    const rewardDebitEvent = new RewardDebitEvent({
      userId: userId,
      rewardPoints: +rewardPoints,
      userWithdrawlId:userWithdrawlId,
      createdAt: creditedAt,
      trackerId: trackerId,
    });
    try {
      rewardDebitEvent.save();
    } catch (error) {
      throw new Error('Error while saving reward credit');
    }
  }
}

export default Reward;
