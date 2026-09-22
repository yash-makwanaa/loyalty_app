import { logger } from '@cashoco/shared';
import { CHAIN_SUPPORT, LLMResponse } from '../../utils';
import { resolveTokenMint } from '../lifi/utils';

interface TokenTrader {
  owner: string;
  tags: string[];
  volume: number;
  trade: number;
  tradeBuy: number;
  tradeSell: number;
  volumeBuy: number;
  volumeSell: number;
}
export interface TokenTradersParams {
  chain: string;
  tokenAddress?: string;
  tokenTicker?: string;
  offset?: number;
  limit?: number;
  sortBy?: string;
  sortType?: string;
  timeFrame?: string;
}

export async function getTokenTradersAction(
  params: TokenTradersParams,
): Promise<LLMResponse<TokenTrader[], TokenTradersParams>> {
  try {
    logger.info(`Fetching token traders for ${params.tokenTicker}:${params.tokenAddress} on ${params.chain}`);
    params.chain = params.chain.toUpperCase();
    if (!CHAIN_SUPPORT[params.chain]) {
      throw new Error(`Chain not supported ${params.chain}`);
    }
    // Check for optional 'birdeye' property
    const birdeyeChain = CHAIN_SUPPORT[params.chain]?.birdeye;
    if (!birdeyeChain) {
      throw new Error(`Birdeye not supported for chain ${params.chain}`);
    }
    const token = await resolveTokenMint(CHAIN_SUPPORT[params.chain].lifi, params.tokenTicker, params.tokenAddress);

    const traders = await getTokenTraders({
      ...params,
      chain: birdeyeChain,
      tokenAddress: token.address,
      tokenTicker: token.symbol,
    });
    return { result: traders, success: true, args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Failed to fetch top traders ${errorMessage}`);
    return {
      success: false,
      error: errorMessage,
      args: params,
    };
  }
}
export async function getTokenTraders(params: TokenTradersParams): Promise<TokenTrader[]> {
  let {
    chain,
    tokenAddress,
    tokenTicker,
    timeFrame = '24h',
    offset = 0,
    limit = 10,
    sortBy = 'volume',
    sortType = 'desc',
  } = params;
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      'x-chain': chain,
      'X-API-KEY': process.env.BIRDEYE_API_KEY!,
    },
  };
  if (tokenTicker?.toUpperCase() === 'SOL') {
    tokenAddress = 'So11111111111111111111111111111111111111112';
  }
  const response = await fetch(
    `https://public-api.birdeye.so/defi/v2/tokens/top_traders?address=${tokenAddress}&time_frame=${timeFrame}&sort_type=${sortType}&sort_by=${sortBy}&offset=${offset}&limit=${limit}`,
    options,
  );
  if (!response.ok) {
    throw new Error(`Token Trades : HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  const traders: TokenTrader[] = responseData.data.items.map((trader: any) => ({
    owner: trader.owner,
    tags: trader.tags,
    volume: trader.volume,
    trade: trader.trade,
    tradeBuy: trader.tradeBuy,
    tradeSell: trader.tradeSell,
    volumeBuy: trader.volumeBuy,
    volumeSell: trader.volumeSell,
  }));
  return traders;
}
