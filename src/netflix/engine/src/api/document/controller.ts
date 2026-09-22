import { Request, Response } from 'express';
import { logger, BadRequestError, DuplicateError, IEvent, topicsRegistry } from '@cashoco/shared';
import { NetflixDataHandler, UserDocument } from '../../utils';
import CONSTANTS from '../../utils/constants';
import { NetflixAccount, NetflixAccountProfile } from '../../models';
import { Queue } from 'bullmq';
import TOPICS from '../../kafka/config';

export const identity = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const html = req.body.document;
  if (!html) {
    throw new BadRequestError('html not found');
  }
  const userId = req.currentUser!.user_id;
  const netflixDataHandler = new NetflixDataHandler();
  const profileData: UserDocument = {
    userId: userId,
    htmlDocument: html,
  };
  let userNeflixAccount;
  try {
    userNeflixAccount = await netflixDataHandler.processIdentity(profileData);
  } catch (error: any) {
    if (error.errorCode == 409) {
      throw new DuplicateError('Email is linked to another account.');
    }
    throw new BadRequestError('Error occured while creating netflix account');
  }
  const result = [
    {
      connectUrl: CONSTANTS.PROFILES_PAGE_PATH,
      maxActionCount: CONSTANTS.MAX_ACTION_COUNT,
      userAgent: CONSTANTS.USER_AGENT,
      scraper: {
        scrapeJs: CONSTANTS.SCRAPE_JS_FOR_PROFILE,
        resEndpoint: CONSTANTS.PROFILE_RES_END_POINT + `?identifier=${userNeflixAccount?.id}`,
      },
      isGlobalExit: false,
    },
  ];
  res.json(result).status(200);
};

export const profile = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser!.user_id;
  const html = req.body.document;
  const accountId = req.query.identifier;
  const account = await NetflixAccount.findOne({ id: accountId });
  if (account?.userId != userId) {
    throw new BadRequestError('Account linked with another existing user');
  } else {
    const userDocument: UserDocument = {
      userId: userId,
      htmlDocument: html,
      account: account.id,
    };
    const netflixDataHandler = new NetflixDataHandler();
    const userProfiles = await netflixDataHandler.processProfiles(userDocument);
    const commonResult = {
      maxActionCount: 1,
      actionJs: CONSTANTS.ACTION_JS,
      interceptor: {
        httpMethod: 'GET',
        cookieFor: CONSTANTS.COOKIE_FOR,
        api: CONSTANTS.INTERCEPT_API,
        attributesToCapture: [{ attribute: 'csv', responseKey: 'csv' }],
        checkStop: 'csv',
      },
      isGlobalExit: false,
    };
    let result = [];
    for (let userProfile of userProfiles) {
      const resEndpoint = CONSTANTS.VIEWED_RES_END_POINT + `?identifier=${userProfile.id}`;
      const connectUrl = CONSTANTS.VIEWED_PAGE_PATH + '/' + userProfile.netflixProfileId;
      const resultData = {
        ...commonResult,
        connectUrl,
        interceptor: [
          {
            ...commonResult.interceptor,
            resEndpoint,
          },
        ],
      };
      result.push(resultData);
    }

    if (result.length > 0) {
      result[result.length - 1].isGlobalExit = true;
    }
    const kafkaProducer = req.app.locals.kafkaProducer;

    let kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.NETFLIX_CONNECTION].produce_scrape_started(),
      data: {
        userId: userId,
        account: accountId,
        userEmail: account.email,
        isActive: account.isActive,
        lastSessionSync: account?.lastSessionSync,
        pendingJobCount: account?.pendingJobCount,
        trackerId,
      },
    };
    kafkaProducer.sendMessage(TOPICS.NETFLIX_CONNECTION, kafkaEvent);
    res.json(result).status(200);
  }
};
export const viewingHistory = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const trackerId = req.header('x-request-id');
  const endOfScrape = req.body.endOfScrape;
  const profileId = req.query.identifier;
  const file = req.body.document;
  let userProfile;
  try {
    userProfile = await NetflixAccountProfile.findOne({ id: profileId });
  } catch (error) {
    throw new BadRequestError('Error while fetching user profile');
  }

  if (userProfile?.userId !== userId) {
    throw new BadRequestError('User profile mismatch');
  }
  try {
    await NetflixAccount.findOneAndUpdate(
      { id: userProfile?.accountId },
      {
        $inc: {
          pendingJobCount: 1,
        },
      },
    );
  } catch (error) {
    throw new BadRequestError('Error while updating user Account');
  }
  const queue = new Queue('Netflix', {
    connection: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
    },
  });
  queue.add('NetflixData', {
    file: file,
    profileId: profileId,
    indentifier: userProfile?.netflixProfileId,
    accountId: userProfile?.accountId,
    userId: userId,
    trackerId: trackerId,
    endOfScrape: endOfScrape,
  });
  res.json({ message: 'ok' }).status(200);
};
