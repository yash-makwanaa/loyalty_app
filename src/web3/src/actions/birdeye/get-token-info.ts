import { logger } from '@cashoco/shared';
import { resolveTokenMint } from '../lifi/utils';
import { CHAIN_SUPPORT, LLMResponse } from '../../utils';

interface TokenInfo {
  address: string;
  decimals: number;
  chain: string;
  liquidity: number;
  logo: string;
  name: string;
  symbol: string;
  volume24hUSD: number;
  volume24hChangePercent: number;
  fdv: number;
  marketcap: number;
  price: number;
  price24hChangePercent: number;
  description?: string;
  twitter?: string;
  website?: string;
  telegram?: string;
}
export interface TokenInfoParams {
  chain: string;
  tokenAddress?: string;
  tokenTicker?: string;
}

export async function getTokenInfoAction(params: TokenInfoParams): Promise<LLMResponse<TokenInfo, TokenInfoParams>> {
  try {
    logger.info(`Fetching token info for ${params.tokenTicker}:${params.tokenAddress} on ${params.chain}`);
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

    const tokenInfo = await getTokenInfo({
      chain: birdeyeChain,
      tokenAddress: token.address,
    });
    return { success: true, result: tokenInfo, args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Failed to fetch token info: ${errorMessage}`);
    return {
      success: false,
      error: errorMessage,
      args: params,
    };
  }
}
export async function getTokenInfo(params: TokenInfoParams): Promise<TokenInfo> {
  let { chain, tokenAddress } = params;
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      'x-chain': chain,
      'X-API-KEY': process.env.BIRDEYE_API_KEY!,
    },
  };
  const response = await fetch(`https://public-api.birdeye.so/defi/token_overview?address=${tokenAddress}`, options);
  if (!response.ok) {
    throw new Error(`Token Info : HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  const tokenInfo: TokenInfo = {
    address: responseData.data.address,
    decimals: responseData.data.decimals,
    liquidity: responseData.data.liquidity,
    logo: responseData.data.logoURI,
    name: responseData.data.name,
    symbol: responseData.data.symbol,
    volume24hUSD: responseData.data.v24hUSD,
    volume24hChangePercent: responseData.data.v24hChangePercent,
    fdv: responseData.data.fdv,
    marketcap: responseData.data.marketCap,
    price: responseData.data.price,
    price24hChangePercent: responseData.data.history24hPrice,
    description: responseData.data.extensions?.description,
    twitter: responseData.data.extensions?.twitter,
    website: responseData.data.extensions?.website,
    telegram: responseData.data.extensions?.telegram,
    chain: chain,
  };
  return tokenInfo;
}
