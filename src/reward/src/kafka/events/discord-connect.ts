import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { IConnectedRewardData, connectedReward } from '../../utils';

@registerTopic(TOPICS.DISCORD_CONNECTION)
class DiscordConnection {
  static async consume_discord_connected(message: IEvent) {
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
}

export default DiscordConnection;
