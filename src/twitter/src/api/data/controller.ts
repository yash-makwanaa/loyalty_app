import { Request, Response } from 'express';
import { logger, BadRequestError } from '@cashoco/shared';
import { TwitterAccount } from '../../models';

export const platformView = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const account = await TwitterAccount.findOne({ userId: userId });
  let hasPendingJobs = account?.isActive ? true : false;
  let result;
  if (!account) {
    throw new BadRequestError(`account not connected for user ${userId}`);
  } else if (account.pendingJobCount == 0 && account.isActive == true) {
    hasPendingJobs = false;
  }
  res.json({
    accounts: {
      connectedAccounts: [
        {
          identifier: account.twitterHandleId,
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
    history: { hasPendingJobs, result: [] },
  });
};
