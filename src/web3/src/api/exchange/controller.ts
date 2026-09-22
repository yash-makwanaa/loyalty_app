import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { exchangeTokensAction, getLifiQuote } from '../../actions';
import { Action, CallAction, Estimate } from '@lifi/sdk';

export const exchangeExecute = async (req: Request, res: Response) => {
  try {
    const {
      fromChain,
      toChain,
      buyTokenTicker,
      buyTokenAddress,
      amount,
      sellTokenTicker,
      sellTokenAddress,
      walletType,
    } = req.body;
    const result = await exchangeTokensAction({
      fromChain,
      toChain,
      buyTokenTicker,
      buyTokenAddress,
      amount,
      sellTokenTicker,
      sellTokenAddress,
      walletType,
      userId: req.currentUser!.user_id,
    });
    if (result.success) {
      res.json(result.result).status(200);
    } else {
      throw new BadRequestError(result.error);
    }
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    throw new BadRequestError(`Error fetching token info ${errorMessage}`);
  }
};

export const exchangeQuote = async (req: Request, res: Response) => {
  try {
    const {
      fromChain,
      toChain,
      buyTokenTicker,
      buyTokenAddress,
      amount,
      sellTokenTicker,
      sellTokenAddress,
      walletType,
    } = req.body;
    const result: { action: Action | CallAction; estimate: Estimate } = await getLifiQuote({
      fromChain,
      toChain,
      buyTokenTicker,
      buyTokenAddress,
      amount,
      sellTokenTicker,
      sellTokenAddress,
      walletType,
      userId: req.currentUser!.user_id,
    });
    res.json(result).status(200);
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching token info ${errorMessage}`);
    throw new BadRequestError(`Error fetching token info ${errorMessage}`);
  }
};
