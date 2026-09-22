import { logger } from '@cashoco/shared';
import { TwitterAccount, TwitterData } from '../models';
import { TwitterService } from '../services';

export interface UserData {
  userId: string;
  account: string;
  twitterId: string;
}

export class TwitterDataHandler {
  public async processData(userData: UserData) {
    const twitterAccount = await TwitterAccount.findOne({ id: userData.account });
    if (!twitterAccount) {
      throw new Error(`account for the user ${userData.userId} not found`);
    }
    const twitterService = new TwitterService();
    const { accessToken } = await twitterService.getAccessTokenForRefreshToken(
      userData.account,
      twitterAccount?.refreshToken!,
    );
    const followers = await twitterService.getFolloweresForUser(accessToken, userData.twitterId);
    const following = await twitterService.getFollowingForUser(accessToken, userData.twitterId);
    const twitterData = new TwitterData ({
      userId:userData.userId,
      account: userData.account,
      following: following,
      followers: followers
    })
    try {
      await twitterData.save()
      logger.info(`Twitter data saved for user ${userData.userId}`)
    } catch (error) {
    throw new Error('Error while saving the twitter data')
    }
  }
}
