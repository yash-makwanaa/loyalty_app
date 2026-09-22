import { Request, Response } from 'express';
import { logger, BadRequestError, IEvent, topicsRegistry, DuplicateError } from '@cashoco/shared';
import { TwitterService } from '../../services';
import { ITwitterAccount, TwitterAccount } from '../../models';
import TOPICS from '../../kafka/config';
import CONSTANTS from '../../utils/constant';
// import { getQueue } from '../../job-queue/queue';

export const constructConnectUrl = async function (req: Request, res: Response) {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const authClient = new TwitterService();
  const { url, codeVerifier } = authClient.generateAuthUrl();
  res.json({ connectUrl: url, extraParams: { codeVerifier: codeVerifier } }).status(200);
};

export const verifyCode = async function (req: Request, res: Response) {
  logger.info(`request ID ${req.header('x-request-id')}`);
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
  const authClient = new TwitterService();
  let accessToken;
  let refreshToken;
  try {
    const res = await authClient.getToken(code, codeVerifier);
    accessToken = res.accessToken;
    refreshToken = res.refreshToken;
  } catch (error) {
    throw new BadRequestError('The code is invalid');
  }
  let userdata;
  try {
    userdata = await authClient.getUserData(accessToken);
  } catch (error) {
    throw new BadRequestError('Error occured while fetching user details');
  }
  const dbFilter = { twitterHandleId: userdata.username };
  const existingAccount: ITwitterAccount | null = await TwitterAccount.findOne(dbFilter);

  logger.info(`Existing User : ${JSON.stringify(existingAccount)}`);

  if (existingAccount != null && existingAccount.userId != userId) {
    throw new DuplicateError('account is linked to another user.');
  }
  const currentDate = new Date();
  const producer = req.app.locals.kafkaProducer;
  const filter = { userId, twitterHandleId: userdata.username };
  let update: any = {
    ...filter,
    refreshToken: refreshToken,
    twitterId: userdata.id,
    twitterHandleName: userdata.name,
    lastSync: currentDate,
    pendingJobCount: 0,
    isActive: true,
    lastActivated: currentDate,
  };
  if (!existingAccount) {
    update = {
      ...filter,
      refreshToken: refreshToken,
      twitterId: userdata.id,
      twitterHandleName: userdata.name,
      lastSync: currentDate,
      pendingJobCount: 0,
      isActive: true,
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
      twitterId: 1,
      isActive: 1,
      lastSync: 1,
      pendingJobCount: 1,
      lastActivated: 1,
      lastRewardsUpdated: 1,
    }, // specify the fields to return
  };

  const userAccount = await TwitterAccount.findOneAndUpdate(filter, update, options);
  logger.info('Saved Twitter Account');
  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.TWITTER_CONNECTION].produce_twitter_connected(),
    data: {
      ...filter,
      ...update,
      account: userAccount?.id,
      trackerId,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      lastRewardsUpdated: userAccount?.lastRewardsUpdated.toISOString(),
      rewardPoints: process.env.TWITTER_CONNECTION_BONUS ?? 0,
    },
  };
  producer.sendMessage(TOPICS.TWITTER_CONNECTION, kafkaEvent);
  // const queue = getQueue();
  // queue.add('fetch_data', {
  //   userId: userId,
  //   twitterAccountId: userAccount?.id,
  //   twitterId: userAccount?.twitterId,
  //   trackerId: trackerId,
  // });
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
    projection: { _id: 0, id: 1, isActive: 1, lastSync: 1, lastDeactivated: 1, lastActivated: 1 },
  };

  const userAccount = await TwitterAccount.findOneAndUpdate(filter, update, options);
  const producer = req.app.locals.kafkaProducer;

  if (!userAccount) {
    throw new BadRequestError(`No active account for user ${userId}`);
  }

  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.TWITTER_CONNECTION].produce_twitter_disconnected(),
    data: {
      ...filter,
      ...update,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastDeactivated: userAccount?.lastDeactivated?.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      ...{ tracker_id: trackerId, twitter_account_id: userAccount?.id },
    },
  };
  producer.sendMessage(TOPICS.TWITTER_CONNECTION, kafkaEvent);

  res.send(userAccount).status(200);
};
