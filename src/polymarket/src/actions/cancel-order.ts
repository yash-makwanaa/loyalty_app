import { logger } from '@cashoco/shared';
import { LLMResponse, WALLET_SUPPORT } from '../utils';
import { UserWallet } from '../models';
import { PolymarketService } from '../services';

interface CancelOrderDetails {
  not_canceled: Record<string, string>;
  canceled: string[];
}
interface CancelParams {
  userId: string;
  orderId: string;
}

export async function cancelOrderAction(params: CancelParams) {
  let { userId, orderId } = params;
  try {
    logger.info(`canceling Order`);
    const result = await cancelOrder(userId, orderId);
    const response: LLMResponse<CancelOrderDetails, CancelParams> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error cancelling order: ${errorMessage}`);
    const response: LLMResponse<CancelOrderDetails, CancelParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}

export async function cancelOrder(userId: string, orderId: string) {
  const userWallet = await UserWallet.findOne({ userId: userId, walletType: WALLET_SUPPORT.EVM });
  if (!userWallet) {
    throw new Error('User wallet not found ');
  }
  const service = new PolymarketService(userWallet?.privateKey as string);
  const { not_canceled, canceled } = await service.cancelOrder(orderId);

  return { not_canceled: not_canceled as Record<string, string>, canceled: canceled as string[] };
}
