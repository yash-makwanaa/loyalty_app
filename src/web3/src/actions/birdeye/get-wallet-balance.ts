import { logger } from '@cashoco/shared';
import { UserWallet } from '../../models';
import { LLMResponse, WALLET_SUPPORT } from '../../utils';

interface WalletBalance {
  totalUsd: number;
  items: {
    address: string;
    balance: number;
    logo: string;
    chainId: string;
    name: string;
    symbol: string;
    priceUsd: number;
    valueUsd: number;
  }[];
}
interface WalletBalanceParms {
  userId: string;
}

export async function getWalletBalanceAction(params: WalletBalanceParms) {
  const { userId } = params;
  try {
    logger.info(`Fetching Wallet balance for user ${userId}.`);
    const userWallet = await UserWallet.findOne({ userId, walletType: WALLET_SUPPORT.SVM });
    if (!userWallet) {
      throw new Error('no user Wallet found');
    }
    const result = await getWalletBalance(userWallet.publicAddress);
    const response: LLMResponse<WalletBalance, WalletBalanceParms> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching wallet balance: ${errorMessage}`);
    const response: LLMResponse<WalletBalance, WalletBalanceParms> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}

export async function getWalletBalance(walletAddress: string) {
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      'x-chain': 'solana',
      'X-API-KEY': process.env.BIRDEYE_API_KEY!,
    },
  };
  const response = await fetch(
    `https://public-api.birdeye.so/v1/wallet/token_list?wallet=${walletAddress}`,
    options,
  );
  if (!response.ok) {
    throw Error(`HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  responseData.data.items.forEach((token: any) => {
    token.balance = token.uiAmount;
    token.logo = token.logoURI;
    delete token.decimals;
    delete token.uiAmount;
    delete token.logoURI;
    token?.icon && delete token.icon;
    delete token.uiAmount;
    delete token.decimals;
  });
  return responseData.data;
}
