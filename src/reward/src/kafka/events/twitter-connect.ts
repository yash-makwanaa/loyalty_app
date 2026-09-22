import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { IConnectedRewardData, IQuestRewardData, connectedReward, questReward } from '../../utils';

@registerTopic(TOPICS.TWITTER_CONNECTION)
class TwitterConnection {
  static async consume_twitter_connected(message: IEvent) {
    const userId = message.data.user_id;
    const rewardPoints = message.data.reward_points;
    const account = message.data.account;
    const platform = message.data.platform;
    const updatedAt = new Date(message.data.last_rewards_updated);
    const trackerId = message.data.tracker_id;
    const rewardData: IConnectedRewardData = {
      userId,
      rewardPoints,
      account,
      platform,
      updatedAt,
      trackerId,
    };
    await connectedReward(rewardData);
  }

  static async consume_user_quest_action_completed(message: IEvent) {
    const userId = message.data.user_id;
    const rewardPoints = message.data.points;
    const account = message.data.account;
    const platform = message.data.platform;
    const trackerId = message.data.tracker_id;
    const rewardData: IQuestRewardData = {
      userId,
      rewardPoints,
      account,
      platform,
      trackerId,
    };
    await questReward(rewardData);
  }
}

export default TwitterConnection;
