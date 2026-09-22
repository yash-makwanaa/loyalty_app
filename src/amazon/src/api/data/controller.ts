import { Request, Response } from 'express';
import { logger, BadRequestError } from '@cashoco/shared';
import { AmazonAccount, AmazonOrder } from '../../models';
import CONSTANTS from '../../utils/constants';

export const platformView = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const account = await AmazonAccount.findOne({ userId: userId });
  let hasPendingJobs = account?.isActive ? true : false;
  let result;
  if (!account) {
    throw new BadRequestError(`account not connected for user ${userId}`);
  } else if (account.pendingJobCount == 0 && account.isActive == true) {
    hasPendingJobs = false;
    result = await AmazonOrder.aggregate()
      .match({ userId })
      .sort({ orderDate: -1 })
      .limit(20)
      .unwind('$items')
      .project({
        title: '$items.name',
        subtitle: '$state',
        weight: '$totalPrice',
        date: '$orderDate',
      });
  }
  const lastSyncDate = account.lastSessionSync ? account.lastSessionSync.getDate() : null;
  const currentDate = new Date();
  const nextSync = lastSyncDate ? new Date(account.lastSessionSync!) : null;
  if (nextSync) nextSync.setDate(lastSyncDate! + CONSTANTS.NEXT_SYNC_IN_DAYS);
  res.json({
    accounts: {
      connectedAccounts: [
        {
          identifier: account.email,
          lastSync: account.lastSessionSync,
          isActive: account.isActive,
          pendingJobCount: account.pendingJobCount,
          lastRewardsUpdated: account.lastRewardsUpdated,
        },
      ],
      maxAccounts: 1,
    },
    timer: {
      lastSync: account.lastSessionSync,
      nextSync: nextSync,
    },
    sync: {
      timerScroll: account.isActive,
      buttonVisibility:
        nextSync!.getTime() - currentDate.getTime() <= 0 && account.isActive ? true : false,
      shouldConsent: true,
    },
    history: { hasPendingJobs, result },
  });
};

export const getRecords = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const account = await AmazonAccount.findOne({
    userId: userId,
    pendingJobCount: 0,
    isActive: true,
  });
  const matchQuery = {
    account: account?.id,
  };
  const offset = +(req.query.offset ?? 0);
  const limit = +(req.query.limit ?? 20);
  const result = await AmazonOrder.aggregate()
    .match(matchQuery)
    .sort({ orderDate: -1 })
    .skip(offset)
    .limit(limit)
    .unwind('$items')
    .project({
      title: '$items.name',
      subtitle: '$state',
      weight: '$totalPrice',
      date: '$orderDate',
    });

  res.json(result).status(200);
};
