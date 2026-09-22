import { BadRequestError, logger } from '@cashoco/shared';
import { Request, Response } from 'express';
import { getOrderBook } from '../../actions';
import { UserWallet } from '../../models';
import { WALLET_SUPPORT } from '../../utils';
import { PolymarketService } from '../../services';

export const getOrderBookApi = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const tokenId = req.params.id;
  try {
    const result = await getOrderBook(userId!, tokenId);
    res.json(result).status(200);
  } catch (error) {
    throw new BadRequestError(String(error));
  }
};

export const claimToken = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const { conditionId, outcomeIndex } = req.body;
  try {
    const userWallet = await UserWallet.findOne({
      userId: userId,
      walletType: WALLET_SUPPORT.EVM,
    });
    if (!userWallet) {
      throw new Error('User wallet not found ');
    }
    const result = await PolymarketService.redeemToken(
      outcomeIndex,
      userWallet?.privateKey as string,
      conditionId,
    );
    return res.json(result).status(200);
  } catch (error) {
    throw new BadRequestError(String(error));
  }
};
