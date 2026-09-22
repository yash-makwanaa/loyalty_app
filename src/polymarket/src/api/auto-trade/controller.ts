import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { UserWallet } from '../../models';

export const toggleAutoTrading = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  try {
    const result = await UserWallet.findOneAndUpdate(
      { userId: req.currentUser?.user_id },
      {
        autoTrade: req.query.value,
      },
    );
    res.status(200).json({
      message: 'ok',
    });
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.info(`Error updating user wallet ${errorMessage}`);
    throw new BadRequestError(`Error updating user wallet`);
  }
};
