import { logger } from '@cashoco/shared';
import { CHAIN_SUPPORT, LLMResponse } from '../../utils';
import { resolveTokenMint } from '../lifi/utils';

interface TokenTrade {
  txHash: string;
  source: string;
  blockUnixTime: number;
  owner: string;
  side: string;
  pricePair: number;
  txType: string;
  from: {
    symbol: string;
    decimals: number;
    address: string;
    amount: string;
    nearestPrice: number;
    changeAmount: number;
  };
  to: {
    symbol: string;
    decimals: number;
    address: string;
    amount: string;
    nearestPrice: number;
    changeAmount: number;
  };
  poolId: string;
}
export interface TokenTradesParams {
  chain: string;
  tokenAddress?: string;
  tokenTicker?: string;
  offset?: number;
  limit?: number;
  sortType?: string;
  txType?: string;
}

export async function getTokenTradesAction(
  params: TokenTradesParams,
): Promise<LLMResponse<TokenTrade[], TokenTradesParams>> {
  try {
    logger.info(`Fetching token trades for ${params.tokenTicker}:${params.tokenAddress} on ${params.chain}`);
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
    const trades = await getTokenTrades({
      ...params,
      chain: birdeyeChain,
      tokenAddress: token.address,
      tokenTicker: token.symbol,
    });
    return { result: trades, success: true, args: params };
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
export async function getTokenTrades(params: TokenTradesParams): Promise<TokenTrade[]> {
  let { chain, tokenAddress, tokenTicker, offset = 0, limit = 10, txType = 'swap', sortType = 'desc' } = params;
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
    `https://public-api.birdeye.so/defi/txs/token?address=${tokenAddress}&offset=${offset}&limit=${limit}&tx_type=${txType}&sort_type=${sortType}`,
    options,
  );
  if (!response.ok) {
    throw new Error(`Token Trades : HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  const trades: TokenTrade[] = responseData.data.items.map((trade: any) => ({
    txHash: trade.txhash,
    source: trade.source,
    blockUnixTime: trade.blockUnixTime,
    owner: trade.owner,
    side: trade.side,
    pricePair: trade.pricePair,
    from: {
      symbol: trade.from.symbol,
      decimals: trade.from.decimals,
      address: trade.from.address,
      amount: trade.from.uiAmount,
      nearestPrice: trade.from.nearestPrice,
      changeAmount: trade.from.uiChangeAmount,
    },
    to: {
      symbol: trade.to.symbol,
      decimals: trade.to.decimals,
      address: trade.to.address,
      amount: trade.to.uiAmount,
      nearestPrice: trade.to.nearestPrice,
      changeAmount: trade.to.uiChangeAmount,
    },
    poolId: trade.poolId,
  }));
  return trades;
}
