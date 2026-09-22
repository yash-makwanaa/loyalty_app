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
interface PlaceLimitOrderParams {
  userId: string;
  tokenId: string;
  isBuy: boolean;
  price: number;
  size: number;
}

export async function placeLimitOrderAction(params: PlaceLimitOrderParams) {
  let { userId, tokenId, size, isBuy, price } = params;
  try {
    logger.info(`Placing limit order for ${tokenId} 
      , size ${size}, price ${price} isBuy:${isBuy}.`);
    const result = await placeLimitOrder(userId, tokenId, isBuy, size, price);
    const response: LLMResponse<OrderDetails, PlaceLimitOrderParams> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error placing order: ${errorMessage}`);
    const response: LLMResponse<OrderDetails, PlaceLimitOrderParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}

export async function placeLimitOrder(
  userId: string,
  tokenId: string,
  isBuy: boolean,
  size: number,
  price: number,
) {
  const userWallet = await UserWallet.findOne({ userId: userId, walletType: WALLET_SUPPORT.EVM });
  if (!userWallet) {
    throw new Error('User wallet not found ');
  }
  const service = new PolymarketService(userWallet?.privateKey as string);
  const { orderID, takingAmount, makingAmount, status, transactionsHashes } =
    await service.placeLimitOrder(tokenId, isBuy, size, price);

  return {
    orderId: orderID as string,
    takingAmount: takingAmount as string,
    makingAmount: makingAmount as string,
    status: status as string,
    transactionsHashes: transactionsHashes as string[],
  };
}
