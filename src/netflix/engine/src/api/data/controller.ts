import { Request, Response } from 'express';
import { logger, BadRequestError } from '@cashoco/shared';
import CONSTANTS from '../../utils/constants';
import { NetflixAccount } from '../../models';

export const platformView = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const account = await NetflixAccount.findOne({ userId: userId });
  let hasPendingJobs = account?.isActive ? true : false;
  const currentDate = new Date();
  const lastSyncDate = account?.lastSessionSync ? account.lastSessionSync.getDate() : null;
  const nextSync = lastSyncDate ? new Date(account?.lastSessionSync!) : null;
  if (nextSync) nextSync.setDate(lastSyncDate! + CONSTANTS.NEXT_SYNC_IN_DAYS);
  if (!account) {
    throw new BadRequestError(`account not connected for user ${userId}`);
  } else if (account.pendingJobCount == 0 && account.isActive == true) {
    hasPendingJobs = false;
  }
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
    history: { hasPendingJobs, result: {} },
  });
};
