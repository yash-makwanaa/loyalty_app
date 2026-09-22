import { singleton } from '@cashoco/shared';
import axios from 'axios';
import openid from 'openid';

@singleton
export class SteamService {
  private realm = process.env.STEAM_REALM!;
  private returnUrl = process.env.STEAM_REDIRECT_URL!;
  private apiKey = process.env.STEAM_API_KEY!;
  private relyingParty = new openid.RelyingParty(this.returnUrl, this.realm, true, true, []);
  private steamBaseUrl = process.env.STEAM_BASE_URL;

  async generateAuthUrl(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.relyingParty.authenticate(`https://steamcommunity.com/openid`, false, (error, authUrl) => {
        if (error) return reject('Authentication failed: ' + error);
        if (!authUrl) return reject('Authentication failed.');

        resolve(authUrl);
      });
    });
  }
  async verify(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      // Verify assertion
      this.relyingParty.verifyAssertion(url, async (error, result) => {
        if (error) {
          return reject(error.message);
        }
        if (!result || !result.authenticated) {
          return reject('Failed to authenticate user.');
        }
        let steamId = result.claimedIdentifier?.replace(
          'https://steamcommunity.com/openid/id/',
          '',
        );
        if (!steamId) {
          return reject('Failed to authenticate user.');
        }
        resolve(steamId);
      });
    });
  }
  async getUserData(steamId: string): Promise<{
    steamId: string;
    personaName: string;
    profileUrl: string;
  }> {
    return new Promise(async (resolve, reject) => {
      try {
        const response = await axios.get(
          `${this.steamBaseUrl}/ISteamUser/GetPlayerSummaries/v0002/?key=${this.apiKey}&steamids=${steamId}`,
        );
        const players = response.data && response.data.response && response.data.response.players;

        if (players && players.length > 0) {
          const player = players[0];
          resolve({
            steamId: steamId,
            personaName: player.personaname,
            profileUrl: player.profileurl,
          });
        } else {
          reject('No players found for the given SteamID.');
        }
      } catch (error: any) {
        reject('Steam server error: ' + error.message);
      }
    });
  }
}
