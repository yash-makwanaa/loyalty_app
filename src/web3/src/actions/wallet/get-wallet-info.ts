import { logger } from '@cashoco/shared';
import { UserWallet } from '../../models';
import { LLMResponse, WALLET_SUPPORT } from '../../utils';

interface WalletInfo {
  publicAddress: string;
  createdAt: string;
}
interface WalletInfoParams {
  userId: string;
}

export async function getWalletInfoAction(params: WalletInfoParams) {
  const { userId } = params;
  try {
    logger.info(`Fetching user wallet info for user: ${userId}`);
    const result = await UserWallet.findOne(
      {
        userId,
        walletType: WALLET_SUPPORT.EVM,
      },
      { _id: 0, publicAddress: 1, createdAt: 1 },
    );
    const response: LLMResponse<WalletInfo, WalletInfoParams> = {
      success: true,
      result: result
        ? {
            publicAddress: result?.publicAddress,
            createdAt: result?.createdAt.toISOString(),
          }
        : undefined,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching user wallet ${errorMessage}`);
    const response: LLMResponse<WalletInfo, WalletInfoParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
