import { Request, Response } from 'express';
import { logger, BadRequestError } from '@cashoco/shared';
import { TakeoutAccount } from '../../models';

export const platformView = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const resultOfAccounts = await TakeoutAccount.aggregate([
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
        downloadHistory: 1,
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

  res.json({
    accounts: {
      connectedAccounts: userAccounts,
      maxAccounts: 1,
    },
    sync: {
      timerScroll: false,
      buttonVisibility:
        !resultOfAccounts[0].accounts[0].downloadHistory[userAccounts[0].downloadHistory.length - 1]
          .end && resultOfAccounts[0].accounts[0].isActive == true
          ? true
          : false,
      shouldConsent: false,
    },
    history: { hasPendingJobs, result: [] },
  });
};
