import { Request, Response } from 'express';
import { logger, BadRequestError, IEvent, topicsRegistry, DuplicateError } from '@cashoco/shared';
import { DiscordService } from '../../services';
import { DiscordAccount, IDiscordAccount } from '../../models';
import TOPICS from '../../kafka/config';
import { getQueue } from '../../job-queue/queue';
import CONSTANTS from '../../utils/constants';

export const connect = (req: Request, res: Response) => {
  const authClient = new DiscordService();
  const { url, codeVerifier } = authClient.generateAuthUrl();
  res.json({ connectUrl: url, extraParams: { codeVerifier: codeVerifier } }).status(200);
};

export const verify = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const queryParameters = req.body.queryParameters;
  const url = new URL(`https://datalayer.co/?${queryParameters}`);
  const code = url.searchParams.get('code');
  if (code == null || code == '' || code == undefined) {
    throw new BadRequestError('code is not recieved');
  }
  const codeVerifier = req.body.extraParams.code_verifier;
  if (codeVerifier == null || codeVerifier == '' || codeVerifier == undefined) {
    throw new BadRequestError('codeVerifier is not recieved');
  }
  const authClient = new DiscordService();
  let tokens;
  try {
    tokens = await authClient.getToken(code, codeVerifier);
  } catch (error) {
    throw new BadRequestError('The code is invalid');
  }
  let accountData;
  try {
    accountData = await authClient.getAccountForToken(tokens.accessToken);
  } catch (error) {
    throw new BadRequestError('Error while fetching account details');
  }

  const discordUserEmail = accountData.userData.email;
  logger.info(`Discord user email : ${JSON.stringify(discordUserEmail)}`);

  const dbFilter = { discordUserEmail: discordUserEmail };
  const existingAccount: IDiscordAccount | null = await DiscordAccount.findOne(dbFilter);

  logger.info(`Existing User : ${JSON.stringify(existingAccount)}`);

  if (existingAccount != null && existingAccount.userId != userId) {
    throw new DuplicateError('Account is linked to another account.');
  }
  const producer = req.app.locals.kafkaProducer;
  const filter = { userId, discordUserEmail };
  const currentDate = new Date();
  let update: any = {
    ...filter,
    refreshToken: tokens.refreshToken,
    isActive: true,
    lastSync: currentDate,
    $inc: { pendingJobCount: 1 },
    discordHandleId: accountData.userData.username,
    lastActivated: currentDate,
  };
  if (!existingAccount) {
    update = {
      ...filter,
      refreshToken: tokens.refreshToken,
      isActive: true,
      lastSync: currentDate,
      $inc: { pendingJobCount: 1 },
      discordHandleId: accountData.userData.username,
      lastRewardsUpdated: currentDate,
      lastActivated: currentDate,
    };
  }
  const options = {
    upsert: true,
    new: true,
    projection: {
      _id: 0,
      id: 1,
      discordId: 1,
      discordUserEmail: 1,
      isActive: 1,
      lastActivated: 1,
      pendingJobCount: 1,
      lastRewardsUpdated: 1,
    }, // specify the fields to return
  };

  const userAccount = await DiscordAccount.findOneAndUpdate(filter, update, options);
  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.DISCORD_CONNECTION].produce_discord_connected(),
    data: {
      ...filter,
      ...update,
      discordAccountId: userAccount?.id,
      trackerId,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastRewardsUpdated: userAccount?.lastRewardsUpdated.toISOString(),
      account: userAccount?.id,
      rewardPoints: process.env.DISCORD_CONNECTION_BONUS ?? 0,
      platform: CONSTANTS.PLATFORM_NAME,
    },
  };
  producer.sendMessage(TOPICS.DISCORD_CONNECTION, kafkaEvent);
  
  res.json({ message: 'ok' }).status(200);
};

export const deactivateAccount = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  logger.info(`Deactivating account for user ${userId}`);
  const filter = { userId, isActive: true };
  const update = { isActive: false, refreshToken: null, lastDeactivated: new Date() };

  const options = {
    new: true,
    projection: { _id: 0, id: 1, isActive: 1, lastSync: 1, lastActivated: 1, lastDeactivated: 1 },
  };

  const userAccount = await DiscordAccount.findOneAndUpdate(filter, update, options);
  const producer = req.app.locals.kafkaProducer;

  if (!userAccount) {
    throw new BadRequestError(`No active Account for user ${userId}`);
  }

  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.DISCORD_CONNECTION].produce_discord_disconnected(),
    data: {
      ...filter,
      ...update,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastDeactivated: userAccount?.lastDeactivated?.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      ...{ tracker_id: trackerId, discord_account_id: userAccount?.id },
    },
  };
  producer.sendMessage(TOPICS.DISCORD_CONNECTION, kafkaEvent);
  res.send(userAccount).status(200);
};
