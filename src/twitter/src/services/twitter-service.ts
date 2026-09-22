import { TwitterApi, UserV2, UserV2TimelineResult } from 'twitter-api-v2';
import { ITwitteruser, TwitterAccount } from '../models';
import { BadRequestError, logger, singleton } from '@cashoco/shared';

@singleton
export class TwitterService {
  twitterClient = new TwitterApi({
    clientId: process.env.TWITTER_CLIENT_ID!,
    clientSecret: process.env.TWITTER_CLIENT_SECRET!,
  });

  generateAuthUrl() {
    const { url, codeVerifier, state } = this.twitterClient.generateOAuth2AuthLink(
      process.env.TWITTER_REDIRECT_URI!,
      {
        scope: [
          'tweet.read',
          'tweet.write',
          'users.read',
          'follows.write',
          'like.write',
          'follows.read',
          'offline.access',
        ],
      },
    );
    return { url, codeVerifier };
  }

  async getToken(
    code: string,
    codeVerifier: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const {
        client: loggedClient,
        accessToken,
        refreshToken,
      } = await this.twitterClient.loginWithOAuth2({
        code,
        codeVerifier,
        redirectUri: process.env.TWITTER_REDIRECT_URI!,
      });

      if (!accessToken || !refreshToken || !loggedClient) {
        throw new Error('The code is invalid');
      }
      return {
        refreshToken: refreshToken,
        accessToken: accessToken,
      };
    } catch (err) {
      throw new Error('The code is invalid');
    }
  }

  async getAccessTokenForRefreshToken(
    accountId: string,
    refreshToken: string,
  ): Promise<{ accessToken: string; client: TwitterApi }> {
    try {
      const val = await this.twitterClient.refreshOAuth2Token(refreshToken);
      if (!val.accessToken || !val.refreshToken) {
        throw new Error('The refresh Token is not valid in val');
      }
      const filter = { id: accountId };
      const update = { refreshToken: val.refreshToken };
      await TwitterAccount.findOneAndUpdate(filter, update);
      return { accessToken: val.accessToken, client: val.client };
    } catch (err) {
      throw new Error(`The refresh Token is not valid ${JSON.stringify(err)}`);
    }
  }

  async getUserData(accessToken: string) {
    const client = new TwitterApi(accessToken);
    try {
      const res = await client.v2.me();
      return res.data;
    } catch (error) {
      throw new Error('Error occured while fetching user details');
    }
  }

  async follow(userId: string, targerTwitterId: string) {
    try {
      const account = await TwitterAccount.findOne({ userId: userId });
      logger.info(`user : ${account?.twitterHandleId}`);
      const authClient = new TwitterService();
      const result = await authClient.getAccessTokenForRefreshToken(
        account?.id,
        account?.refreshToken!,
      );
      const res = await result.client.v2.follow(account?.twitterId!, targerTwitterId);
      if (!res.data.following || res.data.pending_follow) {
        throw new Error(`Failed following twitter account for user ${userId}`);
      }
      return { account: account?.id };
    } catch (error: any) {
      logger.info(JSON.stringify(error));
      throw new Error(error.message);
    }
  }

  async like(userId: string, targetTweetId: string) {
    try {
      const account = await TwitterAccount.findOne({ userId: userId });
      logger.info(`user : ${account?.twitterHandleId}`);
      const authClient = new TwitterService();
      const result = await authClient.getAccessTokenForRefreshToken(
        account?.id,
        account?.refreshToken!,
      );
      const res = await result.client.v2.like(account?.twitterId!, targetTweetId);
      if (!res.data.liked) {
        throw new Error(`Failed liking tweet for user ${userId}`);
      }
      return { account: account?.id };
    } catch (error: any) {
      logger.info(JSON.stringify(error));
      throw new BadRequestError(error.message);
    }
  }

  async retweet(userId: string, targetTweetId: string) {
    let account;
    try {
      account = await TwitterAccount.findOne({ userId: userId });
      const authClient = new TwitterService();
      const result = await authClient.getAccessTokenForRefreshToken(
        account?.id,
        account?.refreshToken!,
      );
      const res = await result.client.v2.retweet(account?.twitterId!, targetTweetId);
      if (!res.data.retweeted) {
        throw new Error(`Failed retweeting for user ${userId}`);
      }
      return { account: account?.id };
    } catch (error: any) {
      const already_retweeted = JSON.stringify(error).includes('already retweeted.');
      if (!already_retweeted) {
        logger.info(JSON.stringify(error));
        throw new BadRequestError(error.message);
      }
      return { account: account?.id };
    }
  }
}
