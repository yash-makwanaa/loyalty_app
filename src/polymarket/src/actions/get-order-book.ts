import { logger } from '@cashoco/shared';
import { LLMResponse, WALLET_SUPPORT } from '../utils';
import { UserWallet } from '../models';
import { PolymarketService } from '../services';

interface OrderBook {
  market: string;
  asset_id: string;
  timestamp: string;
  hash: string;
  bids: {
    price: string;
    size: string;
  }[];
  asks: {
    price: string;
    size: string;
  }[];
  min_order_size: string;
  tick_size: string;
  neg_risk: boolean;
}
interface OrderbookParams {
  userId: string;
  tokenId: string;
}

export async function getOrderBookAction(params: OrderbookParams) {
  let { userId, tokenId } = params;
  try {
    logger.info(`Fetching Orderbook ${userId}.`);
    const result = await getOrderBook(userId, tokenId);
    const response: LLMResponse<OrderBook, OrderbookParams> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching orderbook: ${errorMessage}`);
    const response: LLMResponse<OrderBook, OrderbookParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}

export async function getOrderBook(userId: string, tokenId: string) {
  const userWallet = await UserWallet.findOne({ userId: userId, walletType: WALLET_SUPPORT.EVM });
  if (!userWallet) {
    throw new Error('User wallet not found ');
  }
  const service = new PolymarketService(userWallet?.privateKey as string);
  return await service.getOrderBook(tokenId);
}
