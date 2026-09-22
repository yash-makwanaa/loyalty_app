import { logger } from '@cashoco/shared';
// import { getTokenAddressFromTicker } from '../sendai-fun/utils';
import { CHAIN_SUPPORT, LLMResponse } from '../../utils';
import { resolveTokenMint } from '../lifi/utils';

interface OHLCV {
  address: string;
  c: number;
  h: number;
  l: number;
  o: number;
  intervalType: string;
  unixTime: number;
  v: number;
  currency: string;
}
interface TokenOHLCVParams {
  chain: string;
  tokenAddress?: string;
  tokenTicker?: string;
  intervalType: string;
  currency: string;
  timeFrom: number;
  timeTo: number;
}
export async function getTokenOHLCVAction(params: TokenOHLCVParams): Promise<LLMResponse<OHLCV[], TokenOHLCVParams>> {
  try {
    logger.info(`Fetching token's OHLCV for ${params.tokenTicker}:${params.tokenAddress} on ${params.chain}`);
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

    const OHLCVData = await getTokenOHLCV({
      ...params,
      chain: birdeyeChain,
      tokenAddress: token.address,
      tokenTicker: token.symbol,
    });
    return {
      success: true,
      result: OHLCVData,
      args: params,
    };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching token's OHLCV: ${errorMessage}`);
    return {
      success: false,
      error: errorMessage,
      args: params,
    };
  }
}
export async function getTokenOHLCV(params: TokenOHLCVParams): Promise<OHLCV[]> {
  let { chain, tokenAddress, tokenTicker, intervalType, currency, timeFrom, timeTo } = params;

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
  const url = new URL('https://public-api.birdeye.so/defi/ohlcv');
  url.searchParams.append('address', tokenAddress!);
  url.searchParams.append('type', intervalType);
  url.searchParams.append('currency', currency);
  url.searchParams.append('time_from', timeFrom.toString());
  url.searchParams.append('time_to', timeTo.toString());

  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Token OHCLV : HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  const OHLCVData: OHLCV[] = responseData.data.items.map((item: any) => ({
    address: item.address,
    c: item.c,
    h: item.h,
    l: item.l,
    o: item.o,
    intervalType: item.type,
    unixTime: item.unixTime,
    v: item.v,
    currency: currency,
  }));
  return OHLCVData;
}
