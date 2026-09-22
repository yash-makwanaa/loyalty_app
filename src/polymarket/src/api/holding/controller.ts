import { BadRequestError, logger } from '@cashoco/shared';
import { Request, Response } from 'express';
import { UserWallet } from '../../models';
import { WALLET_SUPPORT } from '../../utils';
import { PolymarketService } from '../../services';

export const getUserHolding = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const limit = +(req.query.limit ?? 0);
  const offset = +(req.query.offset ?? 0);
  const isReedemable: boolean = req.query.isReedemable === 'false' ? false : true;
  const positionType = req.query.positionType;

  try {
    const userWallet = await UserWallet.findOne({
      userId: userId,
      walletType: WALLET_SUPPORT.EVM,
    });
    if (!userWallet) {
      throw new Error('User wallet not found ');
    }
    const service = new PolymarketService(userWallet?.privateKey as string);

    if (positionType === 'closed') {
      return res.json(await service.userClosedPositions(limit, offset)).status(200);
    } else if (positionType === 'current') {
      return res.json(await service.userHoldings(limit, offset, isReedemable)).status(200);
    } else {
      throw new Error('Invalid position type');
    }
  } catch (error) {
    throw new BadRequestError(String(error));
  }
};
