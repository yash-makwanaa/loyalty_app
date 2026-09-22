import { logger } from '@cashoco/shared';
import { LLMResponse } from '../../utils';

interface Token {
  address: string;
  decimals: number;
  liquidity: number;
  logo: string;
  name: string;
  symbol: string;
  volume24hUSD: number;
  volume24hChangePercent: number;
  fdv: number;
  marketcap: number;
  rank: number;
  price: number;
  price24hChangePercent: number;
}
interface TrendingTokensParams {
  sortBy?: string;
  sortType?: string;
  offset?: number;
  limit?: number;
  chain?: string;
}

export async function getTrendingTokensAction(params: TrendingTokensParams) {
  logger.info(`Fetching trending tokens.`);
  try {
    const tokens = await getTrendingTokens(params);
    const result: LLMResponse<Token[], TrendingTokensParams> = {
      success: true,
      result: tokens,
      args: params,
    };
    return result;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Failed to fetch trending tokens ${errorMessage}`);
    const response: LLMResponse<Token[], TrendingTokensParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
export async function getTrendingTokens(params: TrendingTokensParams): Promise<Token[]> {
  let { sortBy = 'rank', sortType = 'asc', offset = 0, limit = 20, chain = 'ethereum' } = params;
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      'x-chain': chain,
      'X-API-KEY': process.env.BIRDEYE_API_KEY!,
    },
  };
  const response = await fetch(
    `https://public-api.birdeye.so/defi/token_trending?sort_by=${sortBy}&sort_type=${sortType}&offset=${offset}&limit=${limit}`,
    options,
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  responseData.data.tokens.forEach((token: any) => {
    token.logo = token.logoURI;
    delete token.logoURI;
  });
  return responseData.data.tokens;
}
