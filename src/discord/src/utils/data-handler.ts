import { logger, singleton } from '@cashoco/shared';
import { DiscordAccount, DiscordServer, DiscordUserConnection } from '../models';
import { DiscordService } from '../services';
import { randomUUID } from 'crypto';

@singleton
export class DiscordDataHandler {
  public async processData(account: string) {
    const userAccount = await DiscordAccount.findOne({ id: account });
    const discordService = new DiscordService();
    let val;
    try {
      val = await discordService.getAccessTokenForRefreshToken(account, userAccount?.refreshToken!);
    } catch (error) {
      throw new Error('Error while fetching user access token');
    }
    let serverList;
    try {
      serverList = await discordService.getUserGuilds(val.accessToken);
    } catch (error) {
      throw new Error('Error occured while fetching user server connections');
    }
    const discordServers = serverList.servers.map((server) => {
      return {
        id:randomUUID(),
        discordServerId: server.id,
        discordServerName: server.name,
      };
    });
    const discordUserconnections = discordServers.map((server)=>{
      return{
        userId:userAccount?.userId,
        serverId:server.discordServerId
      }
    })
    try {
      await DiscordServer.insertMany(discordServers, { ordered: false });
    } catch (error) {
      logger.info(`Error while saving discord servers ${JSON.stringify(error)}`);
    }
    try {
      await DiscordUserConnection.insertMany(discordUserconnections, { ordered: false });
    } catch (error: any) {
      logger.info(`Error while saving discord userconnections ${JSON.stringify(error)}`);
      return { insertedDocs: error.insertedDocs.length }
    }
    return { insertedDocs: discordUserconnections.length };
  }
}
