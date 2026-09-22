import { logger, singleton } from '@cashoco/shared';
import DiscordOauth2, { PartialGuild, TokenRequestResult, User } from 'discord-oauth2';
import { DiscordAccount } from '../models';
import { randomBytes, createHash } from 'crypto';
import axios from 'axios';
import qs from 'qs';

@singleton
export class DiscordService {
  SCOPE = 'identify guilds email';
  authClient = new DiscordOauth2({
    clientId: process.env.DISCORD_CLIENT_ID,
    clientSecret: process.env.DISCORD_CLIENT_SECRET,
    redirectUri: process.env.DISCORD_REDIRECT_URL,
  });
  generateAuthUrl() {
    const codeVerifier = randomBytes(32).toString('hex');
    const hash = createHash('sha256').update(codeVerifier).digest('base64');
    const challenge = hash.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const url = this.authClient.generateAuthUrl({ scope: this.SCOPE });
    return {
      url: url + '&code_challenge=' + challenge + '&code_challenge_method=S256',
      codeVerifier: codeVerifier,
    };
  }
  async getToken(
    code: string,
    codeVerifier: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      let data = qs.stringify({
        client_id: process.env.DISCORD_CLIENT_ID,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: process.env.DISCORD_REDIRECT_URL,
        code_verifier: codeVerifier,
      });
      const response = await axios.post('https://discord.com/api/oauth2/token', data, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });
      if (!response.data.access_token || !response.data.refresh_token) {
        throw new Error('The code is invalid');
      }
      return {
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
      };
    } catch (err) {
      logger.info(err);
      throw new Error('The code is invalid');
    }
  }

  async getAccountForToken(accessToken: string): Promise<{ userData: User }> {
    try {
      const userData: User = await this.authClient.getUser(accessToken);
      if (!userData) {
        throw new Error('The account details cannot be fetched.');
      }
      return { userData };
    } catch (err) {
      throw new Error('The account details cannot be fetched.');
    }
  }
  async getAccessTokenForRefreshToken(
    accountId: string,
    refreshToken: string,
  ): Promise<{ accessToken: string }> {
    try {
      const val = await this.authClient.tokenRequest({
        refreshToken: refreshToken,
        scope: this.SCOPE,
        grantType: 'refresh_token',
      });
      if (!val.access_token || !val.refresh_token) {
        throw new Error('The refresh Token is not valid in val');
      }
      const filter = { id: accountId };
      const update = { refreshToken: val.refresh_token };
      await DiscordAccount.findOneAndUpdate(filter, update);
      return { accessToken: val.access_token };
    } catch (err) {
      throw new Error(`The refresh Token is not valid ${JSON.stringify(err)}`);
    }
  }
  async getUserGuilds(accessToken: string): Promise<{ servers: PartialGuild[] }> {
    try {
      const val: PartialGuild[] = await this.authClient.getUserGuilds(accessToken);
      return { servers: val };
    } catch (err) {
      throw new Error(
        `error occured while fetching user server connections ${JSON.stringify(err)}`,
      );
    }
  }
}
