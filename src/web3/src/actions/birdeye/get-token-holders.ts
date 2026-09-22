import { logger } from '@cashoco/shared';
import { resolveTokenMint } from '../lifi/utils';
import { CHAIN_SUPPORT, LLMResponse } from '../../utils';

interface TokenHolder {
  owner: string;
  amount: number;
}
export interface TokenHoldersParams {
  chain: string;
  tokenAddress?: string;
  tokenTicker?: string;
  offset?: number;
  limit?: number;
}

export async function getTokenHoldersAction(
  params: TokenHoldersParams,
): Promise<LLMResponse<TokenHolder[], TokenHoldersParams>> {
  try {
    logger.info(`Fetching token holders for ${params.tokenTicker}:${params.tokenAddress} on ${params.chain}`);
    params.chain = params.chain.toUpperCase();
    if (!CHAIN_SUPPORT[params.chain]) {
      throw new Error(`Chain not supported ${params.chain}`);
    }
    const birdeyeChain = CHAIN_SUPPORT[params.chain]?.birdeye;
    if (!birdeyeChain) {
      throw new Error(`Birdeye not supported for chain ${params.chain}`);
    }
    const token = await resolveTokenMint(CHAIN_SUPPORT[params.chain].lifi, params.tokenTicker, params.tokenAddress);
    // Check for optional 'birdeye' property

    const holders = await getTokenHolders({
      ...params,
      chain: birdeyeChain,
      tokenAddress: token.address,
      tokenTicker: token.symbol,
    });
    return { success: true, result: holders, args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Failed to fetch token holders: ${errorMessage}`);
    return {
      success: false,
      error: errorMessage,
      args: params,
    };
  }
}
export async function getTokenHolders(params: TokenHoldersParams): Promise<TokenHolder[]> {
  let { chain, tokenAddress, tokenTicker, limit = 10, offset = 0 } = params;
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
    `https://public-api.birdeye.so/defi/v3/token/holder?address=${tokenAddress}&offset=${offset}&limit=${limit}`,
    options,
  );
  if (!response.ok) {
    throw new Error(`Token Holders : HTTP error! status: ${response.status}`);
  }
  const responseData = await response.json();
  const holders: TokenHolder[] = responseData.data.items.map((holder: any) => ({
    owner: holder.owner,
    amount: holder.ui_amount,
  }));
  return holders;
}
