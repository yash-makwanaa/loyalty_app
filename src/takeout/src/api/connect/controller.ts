import { Request, Response } from 'express';
import { BadRequestError, IEvent, logger, topicsRegistry } from '@cashoco/shared';
import { CONSTANTS } from '../../utils';
import TOPICS from '../../kafka/config';
import { TakeoutAccount } from '../../models';

export const constructConnectUrl = async function (req: Request, res: Response) {
  res
    .json({
      connectUrl: CONSTANTS.IDENTITY_URL,
      maxActionCount: CONSTANTS.MAX_ACTION_COUNT_IDENTITY,
      headers: {
        'x-user-agent': CONSTANTS.USER_AGENT,
      },
      scraper: {
        resEndpoint: CONSTANTS.IDENTITY_RES_END_POINT,
        scrapeJs: CONSTANTS.SCRAPE_JS_FOR_IDENTITY,
      },
      isGlobalExit: false,
    })
    .status(200);
};

export const deactivateAccount = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const userEmail = req.body.user_email;
  logger.info(`Deactivating account for user ${userId} `);
  const filter = { userId, userEmail, isActive: true };
  const update = { isActive: false, lastDeactivated: new Date() };

  const options = {
    new: true,
    projection: {
      _id: 0,
      id: 1,
      userId: 1,
      userEmail: 1,
      isActive: 1,
      lastSync: 1,
      lastActivated: 1,
      lastDeactivated: 1,
      lastRewardsUpdated: 1,
    },
  };

  const userAccount = await TakeoutAccount.findOneAndUpdate(filter, update, options);
  const producer = req.app.locals.kafkaProducer;

  if (!userAccount) {
    throw new BadRequestError(`No active Account for user ${userId} `);
  }

  let kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.TAKEOUT].produce_takeout_disconnected(),
    data: {
      ...filter,
      ...update,
      lastActivated: userAccount?.lastActivated?.toISOString(),
      lastDeactivated: userAccount?.lastDeactivated?.toISOString(),
      platform: CONSTANTS.PLATFORM_NAME,
      ...{ tracker_id: trackerId, account: userAccount?.id },
    },
  };
  producer.sendMessage(TOPICS.TAKEOUT, kafkaEvent);

  res.send(userAccount).status(200);
};

