import { Request, Response } from 'express';
import { logger, BadRequestError, IEvent, topicsRegistry, DuplicateError } from '@cashoco/shared';
import { GmailAccount, IGmailAccount } from '../../models';
import { GoogleService } from '../../services';
import TOPICS from '../../kafka/config';
import { platformsRegistry } from '../../platforms';
import { CONSTANTS } from '../../utils/constants';

export const constructConnectUrl = async function (req: Request, res: Response) {
  const authClient = new GoogleService();
  res.json({ connectUrl: authClient.generateAuthUrl() }).status(200);
};

export const verifyCode = async (req: Request, res: Response) => {
  const googleService = new GoogleService();
  const country = req.currentUser?.user_info.country_code;
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const queryParameters = req.body.queryParameters;
  const url = new URL(`https://datalayer.co/?${queryParameters}`);
  const code = url.searchParams.get('code');
  if (code == null || code == '' || code == undefined) {
    throw new BadRequestError('code is not recieved');
  }

  logger.info(`Requesting for access token using code : ${code}`);
  let tokens;
  try {
    tokens = await googleService.getToken(code);
  } catch (error) {
    throw new BadRequestError('The code is invalid');
  }
  let userPayload;
  try {
    userPayload = await googleService.verifyIDToken(tokens.idToken);
  } catch (error) {
    throw new BadRequestError('Invalid IDToken');
  }
  const userEmail = userPayload.email;
  logger.info(`User Email : ${JSON.stringify(userEmail)}`);

  const dbFilter = { userEmail: userEmail };
  const existingAccount: IGmailAccount | null = await GmailAccount.findOne(dbFilter);

  logger.info(`Existing User : ${JSON.stringify(existingAccount)}`);

  if (existingAccount != null && existingAccount.userId != userId) {
    throw new DuplicateError('Email is linked to another account.');
  }
  const currentDate = new Date();
  const producer = req.app.locals.kafkaProducer;
  const filter = { userId, userEmail };
  let update: any = {
    ...filter,
    refreshToken: tokens.refreshToken,
    isActive: true,
    lastSync: currentDate,
    pendingJobCount: Object.keys(platformsRegistry).length,
    lastActivated: currentDate,
  };

  if (!existingAccount) {
    update = {
      ...filter,
      refreshToken: tokens.refreshToken,
      isActive: true,
      lastSync: currentDate,
      pendingJobCount: Object.keys(platformsRegistry).length,
      lastActivated: currentDate,
      lastRewardsUpdated: currentDate,
    };
  }
  const options = {
    upsert: true,
    new: true,
    projection: {
      _id: 0,
      id: 1,
      userEmail: 1,
      isActive: 1,
      lastSync: 1,
      lastActivated: 1,
      lastRewardsUpdated: 1,
      pendingJobCount: 1,
    }, // specify the fields to return
  };

  const userAccount = await GmailAccount.findOneAndUpdate(filter, update, options);

  logger.info('Saved Gmail Account');
  const inactiveAccountsCount = await GmailAccount.countDocuments({
    userId: userId,
    isActive: false,
  });
  const kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.GMAIL_CONNECTION].produce_gmail_connected(),
    data: {
      ...filter,
      ...update,
      ...{ trackerId, inactiveAccountsCount },
      account: userAccount?.id,
      lastRewardsUpdated: userAccount?.lastRewardsUpdated.toISOString(),
      lastActivated: userAccount?.lastActivated?.toISOString(),
      country: country,
      rewardPoints: process.env.GMAIL_CONNECTION_BONUS ?? 0,
      platform: CONSTANTS.PLATFORM_NAME,
    },
  };
  producer.sendMessage(TOPICS.GMAIL_CONNECTION, kafkaEvent);

  res.send(userAccount).status(200);
};

export const deactivateAccount = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const userEmail = req.body.user_email;
  logger.info(`Deactivating account for user ${userId} and email ${userEmail}`);
  const filter = { userId, userEmail, isActive: true };
  const update = { isActive: false, refreshToken: null, lastDeactivated: new Date() };

  const options = {
    new: true,
    projection: {
      _id: 0,
      id: 1,
      userEmail: 1,
      isActive: 1,
      lastSync: 1,
      pendingJobCount: 1,
      lastDeactivated: 1,
      lastActivated: 1,
    }, // specify the fields to return
  };

  const userAccount = await GmailAccount.findOneAndUpdate(filter, update, options);
  const producer = req.app.locals.kafkaProducer;

  if (!userAccount) {
    throw new BadRequestError(`No active Account for user ${userId} and email ${userEmail}`);
  }

  const kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.GMAIL_CONNECTION].produce_gmail_disconnected(),
    data: {
      ...filter,
      ...update,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastDeactivated: userAccount?.lastDeactivated?.toISOString(),
      activeBonus: process.env.GMAIL_ACTIVE_BONUS ?? 0,
      platform: CONSTANTS.PLATFORM_NAME,
      ...{ tracker_id: trackerId, gmail_account_id: userAccount?.id },
    },
  };
  producer.sendMessage(TOPICS.GMAIL_CONNECTION, kafkaEvent);

  res.send(userAccount).status(200);
};
