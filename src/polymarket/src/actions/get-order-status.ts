import { logger } from '@cashoco/shared';
import { LLMResponse, WALLET_SUPPORT } from '../utils';
import { UserWallet } from '../models';
import { PolymarketService } from '../services';

interface OrderStatusDetails {
  id: string;
  status: string;
  owner: string;
  maker_address: string;
  market: string;
  asset_id: string;
  side: string;
  original_size: string;
  size_matched: string;
  price: string;
  outcome: string;
  expiration: string;
  order_type: string;
  associate_trades: string[];
  created_at: number;
}
interface OrderStatusParams {
  userId: string;
  orderId: string;
}

export async function getOrderStatusAction(params: OrderStatusParams) {
  let { userId, orderId } = params;
  try {
    logger.info(`Fetching Order status.`);
    const result = await getOrderStatus(userId, orderId);
    const response: LLMResponse<OrderStatusDetails, OrderStatusParams> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching order status: ${errorMessage}`);
    const response: LLMResponse<OrderStatusDetails, OrderStatusParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}

export async function getOrderStatus(userId: string, orderId: string) {
  const userWallet = await UserWallet.findOne({ userId: userId, walletType: WALLET_SUPPORT.EVM });
  if (!userWallet) {
    throw new Error('User wallet not found ');
  }
  const service = new PolymarketService(userWallet?.privateKey as string);
  return await service.orderStatus(orderId);
}
