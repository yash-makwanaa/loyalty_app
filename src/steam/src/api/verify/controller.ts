import { Request, Response } from 'express';
import { logger, BadRequestError, IEvent, topicsRegistry, DuplicateError } from '@cashoco/shared';
import { SteamService } from '../../services';
import TOPICS from '../../kafka/config';
import { ISteamAccount, SteamAccount } from '../../models';
import CONSTANTS from '../../utils/constant';
// import { getQueue } from '../../job-queue/queue';

export const constructConnectUrl = async function (req: Request, res: Response) {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const authClient = new SteamService();
  try {
    const url = await authClient.generateAuthUrl();
    res.json({ connectUrl: url }).status(200);
  } catch (error) {
    throw new BadRequestError('error while creating connect url');
  }
};

export const verifyCode = async function (req: Request, res: Response) {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const queryParameters = req.body.queryParameters;
  if (queryParameters == null || queryParameters == '' || queryParameters == undefined) {
    throw new BadRequestError('code is not recieved');
  }
  const authClient = new SteamService();
  let steamId;
  try {
    steamId = await authClient.verify(`?${queryParameters}`);
  } catch (error) {
    throw new BadRequestError('The code is invalid');
  }
  const dbFilter = { steamId: steamId };
  const existingAccount: ISteamAccount | null = await SteamAccount.findOne(dbFilter);

  logger.info(`Existing User : ${JSON.stringify(existingAccount)}`);

  if (existingAccount != null && existingAccount.userId != userId) {
    throw new DuplicateError('account is linked to another user.');
  }
  let userdata;
  try {
    userdata = await authClient.getUserData(steamId);
  } catch (error) {
    throw new BadRequestError('Error occured while fetching user details');
  }
  const currentDate = new Date();
  const producer = req.app.locals.kafkaProducer;
  const filter = { userId, steamId: userdata?.steamId };
  let update: any = {
    ...filter,
    personaName: userdata.personaName,
    profileUrl: userdata.profileUrl,
    lastSync: currentDate,
    pendingJobCount: 0,
    isActive: true,
    lastActivated: currentDate,
  };
  if (!existingAccount) {
    update = {
      ...filter,
      personaName: userdata.personaName,
      profileUrl: userdata.profileUrl,
      lastSync: currentDate,
      pendingJobCount: 0,
      isActive: true,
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
      steamId: 1,
      isActive: 1,
      lastSync: 1,
      pendingJobCount: 1,
      lastActivated: 1,
      lastRewardsUpdated: 1,
    }, // specify the fields to return
  };

  const userAccount = await SteamAccount.findOneAndUpdate(filter, update, options);
  logger.info('Saved Steam Account');
  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.STEAM_CONNECTION].produce_steam_connected(),
    data: {
      ...filter,
      ...update,
      account: userAccount?.id,
      trackerId,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastRewardsUpdated: userAccount?.lastRewardsUpdated.toISOString(),
      rewardPoints: process.env.STEAM_CONNECTION_BONUS ?? 0,
      platform: CONSTANTS.PLATFORM_NAME,
    },
  };
  producer.sendMessage(TOPICS.STEAM_CONNECTION, kafkaEvent);
  // const queue = getQueue();
  // queue.add('fetch_data', {
  //   userId: userId,
  //   account: userAccount?.id,
  //   steamId: userAccount?.steamId,
  //   trackerId: trackerId,
  // });
  res.json({ message: 'ok' }).status(200);
};

export const deactivateAccount = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  logger.info(`Deactivating account for user ${userId}`);
  const filter = { userId, isActive: true };
  const update = { isActive: false, lastDeactivated: new Date() };

  const options = {
    new: true,
    projection: { _id: 0, id: 1, isActive: 1, lastSync: 1, lastDeactivated: 1, lastActivated: 1 },
  };

  const userAccount = await SteamAccount.findOneAndUpdate(filter, update, options);
  const producer = req.app.locals.kafkaProducer;

  if (!userAccount) {
    throw new BadRequestError(`No active account for user ${userId}`);
  }

  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.STEAM_CONNECTION].produce_steam_disconnected(),
    data: {
      ...filter,
      ...update,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastDeactivated: userAccount?.lastDeactivated?.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      ...{ tracker_id: trackerId, steam_account_id: userAccount?.id },
    },
  };
  producer.sendMessage(TOPICS.STEAM_CONNECTION, kafkaEvent);

  res.send(userAccount).status(200);
};
