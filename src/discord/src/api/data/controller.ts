import { Request, Response } from 'express';
import { logger, BadRequestError } from '@cashoco/shared';
import { DiscordAccount, DiscordServer, DiscordUserConnection } from '../../models';

export const platformView = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const account = await DiscordAccount.findOne({ userId: userId });
  let hasPendingJobs = account?.isActive ? true : false;
  let result;
  if (!account) {
    throw new BadRequestError(`account not connected for user ${userId}`);
  } else if (account.pendingJobCount == 0 && account.isActive == true) {
    hasPendingJobs = false;
    const discordServers = await DiscordUserConnection.find({ userId: userId });
    const discordServerList = discordServers.map((item) => item.serverId);
    result = await DiscordServer.aggregate()
      .match({ discordServerId: { $in: discordServerList } })
      .limit(20)
      .project({
        title: '$discordServerName',
        // subtitle: '$state',
        // weight: '$totalPrice',
        // date: '$orderDate',
      });
  }
  res.json({
    accounts: {
      connectedAccounts: [
        {
          identifier: account.discordHandleId,
          lastSync: account.lastSync,
          isActive: account.isActive,
          pendingJobCount: account.pendingJobCount,
          lastRewardsUpdated: account.lastRewardsUpdated,
        },
      ],
      maxAccounts: 1,
    },
    sync: {
      timerScroll: false,
      buttonVisibility: false,
      shouldConsent: false,
    },
    history: { hasPendingJobs, result },
  });
};

export const getRecords = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const discordServers = await DiscordUserConnection.find({ userId: userId });
  const discordServerList = discordServers.map((item) => item.serverId);
  const matchQuery = {
    id: { $in: discordServerList },
  };
  const offset = +(req.query.offset ?? 0);
  const limit = +(req.query.limit ?? 20);
  const result = await DiscordServer.aggregate()
    .match(matchQuery)
    .skip(offset)
    .limit(limit)
    .project({
      title: '$discordServerName',
      // subtitle: '$state',
      // weight: '$totalPrice',
      // date: '$orderDate',
    });

  res.json(result).status(200);
};
