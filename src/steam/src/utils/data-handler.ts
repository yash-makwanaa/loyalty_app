import { logger } from '@cashoco/shared';
import { SteamService } from '../services';

export interface UserData {
  userId: string;
  account: string;
  steamId: string;
}

export class SteamDataHandler {
  public async processData(userData: UserData) {
      logger.info(`queue working`)
  }
}
