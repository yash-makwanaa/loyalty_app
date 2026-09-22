import { logger } from '@cashoco/shared';
import { LLMResponse, WALLET_SUPPORT } from '../utils';
import { UserWallet } from '../models';
import { PolymarketService } from '../services';
import { OpenOrder } from '@polymarket/clob-client';

interface GetOpenOrdersParams {
  userId: string;
}

export async function getOpenOrdersAction(params: GetOpenOrdersParams) {
  let { userId } = params;
  try {
    logger.info(`Fetching open orders ${userId}.`);
    const result = await getOpenOrders(userId);
    const response: LLMResponse<OpenOrder[], GetOpenOrdersParams> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching open orders: ${errorMessage}`);
    const response: LLMResponse<OpenOrder[], GetOpenOrdersParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}

export async function getOpenOrders(userId: string) {
  const userWallet = await UserWallet.findOne({ userId: userId, walletType: WALLET_SUPPORT.EVM });
  if (!userWallet) {
    throw new Error('User wallet not found ');
  }
  const service = new PolymarketService(userWallet?.privateKey as string);
  return await service.getOpenOrders();
}
