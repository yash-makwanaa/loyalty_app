import { logger } from '@cashoco/shared';
import { LLMResponse } from '../../utils/interfaces';
import { SwapTx } from '../../models';

interface WhaleAlertsParams {
  offset?: number;
  limit?: number;
  chain?: string;
  amount?: number;
}
interface IWhaleAlert {
  id: string;
  walletAddress: string;
  walletLabel: string;
  txHash: string;
  txType: string;
  chain: string;
  timestamp: number;
  fromToken: {
    address: string;
    amount: number;
    amountUsd: number;
    priceUsd: number;
    name: string;
    ticker: string;
    logo: string;
  };
  toToken: {
    address: string;
    amount: number;
    amountUsd: number;
    priceUsd: number;
    name: string;
    symbol: string;
    logo: string;
  };
  action: string;
  createdAt: string;
}
export const getWhaleAlertsAction = async (
  params: WhaleAlertsParams,
): Promise<LLMResponse<IWhaleAlert[], {}>> => {
  try {
    logger.info(`Fetching whale alerts`);
    const result = await getWhaleAlerts(params);
    const response = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error creating alert: ${errorMessage}`);
    const response = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
};

export async function getWhaleAlerts(params: WhaleAlertsParams): Promise<IWhaleAlert[]> {
  const match: any = {};
  if (params.chain) {
    match['chain'] = params.chain;
  }
  if (params.amount && params.amount > 0) {
    match['fromToken.amountUsd'] = { $gte: params.amount };
  }
  const result = await SwapTx.aggregate()
    .match(match)
    .sort({ createdAt: -1 })
    .skip(params.offset ?? 0)
    .limit(params.limit ?? 10)
    .project({
      id: '$id',
      walletAddress: '$walletAddress',
      walletLabel: '$walletLabel',
      txHash: '$txHash',
      txType: '$txType',
      action: '$action',
      chain: '$chain',
      fromToken: '$fromToken',
      toToken: '$toToken',
      createdAt: '$createdAt',
    });
  return result;
}
