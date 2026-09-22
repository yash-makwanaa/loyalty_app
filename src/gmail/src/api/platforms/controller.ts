import { Request, Response } from 'express';
import { BadRequestError, IEvent, logger, topicsRegistry } from '@cashoco/shared';
import { platformsRegistry } from '../../platforms';
import { GmailAccount } from '../../models';
interface PlatformItem {
  displayName: string;
  platform: string;
  icon: string;
  records: number;
}

export const platformView = async function (req: Request, res: Response) {
  const userId = req.currentUser?.user_id;
  if (!userId) {
    throw new BadRequestError('The user id is invalid.');
  }

  const resultOfAccounts = await GmailAccount.aggregate([
    {
      $match: { userId: userId },
    },
    {
      $project: {
        _id: 0,
        identifier: '$userEmail',
        isActive: 1,
        lastSync: 1,
        pendingJobCount: 1,
        lastRewardsUpdated: 1,
      },
    },
    {
      $group: {
        _id: null,
        totalPendingJobs: { $sum: '$pendingJobCount' },
        accounts: { $push: '$$ROOT' },
      },
    },
  ]);

  if (resultOfAccounts.length === 0) {
    throw new BadRequestError('No matching records found.');
  }
  const hasPendingJobs = resultOfAccounts[0].totalPendingJobs > 0;
  const userAccounts = resultOfAccounts[0].accounts;
  const platformItems: PlatformItem[] = [];
  if (!hasPendingJobs) {
    // Aggregate the records by platform

    const sumOfRecords = await GmailAccount.aggregate([
      {
        $match: {
          userId: userId,
          pendingJobCount: 0,
          isActive: true,
        },
      },
      {
        $project: {
          platformsArray: { $objectToArray: '$platforms' },
        },
      },
      {
        $unwind: '$platformsArray',
      },
      {
        $group: {
          _id: '$platformsArray.k',
          totalRecords: { $sum: '$platformsArray.v.records' },
        },
      },
    ]);

    const summedRecordsByPlatform: { [key: string]: number } = {};
    sumOfRecords.forEach((result) => {
      summedRecordsByPlatform[result._id] = result.totalRecords;
    });

    for (const key of Object.keys(platformsRegistry)) {
      const platformHandler = platformsRegistry[key];
      const platformInfo = platformHandler.platformInfo;
      if (
        req.currentUser?.user_info.country_code !== 'IN' &&
        platformHandler.isPlatformGeoSensitive
      ) {
        continue;
      }
      const records = key in summedRecordsByPlatform ? summedRecordsByPlatform[key] : 0;
      platformItems.push({ ...platformInfo, records });
    }
  }

  const response = {
    accounts: {
      connectedAccounts: userAccounts,
      maxAccounts: 3,
    },
    subPlatforms: {
      hasPendingJobs,
      platformItems,
    },
    sync: {
      timerScroll: false,
      buttonVisibility: false,
      shouldConsent: false,
    },
  };
  res.json(response).status(200);
};

export const getRecords = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  if (!userId) {
    throw new BadRequestError('The user id is invalid.');
  }
  const selector = ((req.query.selector as string) || 'empty').toLowerCase();

  const accounts = await GmailAccount.find({ userId: userId, pendingJobCount: 0, isActive: true });
  const accountIdList = accounts.map((account) => account.id);
  if (selector in platformsRegistry) {
    const handler = platformsRegistry[selector];
    const items = await handler.getDetails(
      accountIdList,
      +(req.query.offset ?? 0),
      +(req.query.limit ?? 20),
    );
    res.json(items).status(200);
  } else {
    logger.info(`The platform ${selector} is not currently supported.`);
    res.json([]).status(200);
  }
};
