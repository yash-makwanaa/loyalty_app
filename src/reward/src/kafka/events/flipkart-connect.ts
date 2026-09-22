import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import {
  IConnectedRewardData,
  IDisconnectData,
  connectedReward,
  settleDisconnect,
} from '../../utils';

@registerTopic(TOPICS.FLIPKART_CONNECTION)
class FlipkartConnection {
  static async consume_flipkart_connected(message: IEvent) {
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
  static async consume_flipkart_disconnected(message: IEvent) {
    const userId = message.data.user_id;
    const account = message.data.flipkart_account_id;
    const platform = message.data.platform;
    const lastActivated = new Date(message.data.last_activated);
    const lastDeactivated = new Date(message.data.last_deactivated);
    const activeBonus = message.data.active_bonus;
    const trackerId = message.data.tracker_id;
    const disconnectData: IDisconnectData = {
      userId,
      platform,
      accountId: account,
      lastActivated,
      lastDeactivated,
      activeBonus,
      trackerId,
    };
    await settleDisconnect(disconnectData);
  }
}

export default FlipkartConnection;
