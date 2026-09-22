import { logger } from '@cashoco/shared';
import { LLMResponse, WALLET_SUPPORT } from '../utils';
import { UserWallet } from '../models';
import { PolymarketService } from '../services';

interface OrderDetails {
  orderId: string;
  takingAmount: string;
  makingAmount: string;
  status: string;
  transactionsHashes: string[];
}
interface PlaceMarketOrderParams {
  userId: string;
  tokenId: string;
  isBuy: boolean;
  amount: number;
}

export async function placeMarketOrderAction(params: PlaceMarketOrderParams) {
  let { userId, tokenId, amount, isBuy } = params;
  try {
    logger.info(`Placing Order for ${tokenId} 
      , amount ${amount}, isBuy:${isBuy}.`);
    const result = await placeMarketOrder(userId, tokenId, isBuy, amount);
    const response: LLMResponse<OrderDetails, PlaceMarketOrderParams> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error placing order: ${errorMessage}`);
    const response: LLMResponse<OrderDetails, PlaceMarketOrderParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}

export async function placeMarketOrder(userId: string, tokenId: string, isBuy: boolean, amount: number) {
  const userWallet = await UserWallet.findOne({ userId: userId, walletType: WALLET_SUPPORT.EVM });
  if (!userWallet) {
    throw new Error('User wallet not found ');
  }
  const service = new PolymarketService(userWallet?.privateKey as string);
  const { orderID, takingAmount, makingAmount, status, transactionsHashes } =
    await service.placeMarketOrder(tokenId, isBuy, amount);

  return {
    orderId: orderID as string,
    takingAmount: takingAmount as string,
    makingAmount: makingAmount as string,
    status: status as string,
    transactionsHashes: transactionsHashes as string[],
  };
}
