import { logger } from '@cashoco/shared';
import { CoinGecko } from '../../coin-gecko';
import { LLMResponse } from '../../utils';

interface TokenPrice {
  tokenTicker: string;
  price: number;
  valueIn: string;
}
interface TokenPriceParams {
  tokenTicker: string;
}

export async function getTokenPriceAction(params: TokenPriceParams) {
  const { tokenTicker } = params;
  try {
    logger.info(`Getting token price for ${tokenTicker}`);
    const coinGecko = new CoinGecko();
    const tokensMap = await coinGecko.getCGCoins();
    const tokenId = tokensMap[tokenTicker];
    if (!tokenId) {
      throw new Error(`Currently we don't support ${tokenTicker} token`);
    }
    const price = await coinGecko.getCGTokenPrice(tokenId);
    const response: LLMResponse<TokenPrice, TokenPriceParams> = {
      success: true,
      result: { tokenTicker, price, valueIn: 'USD' },
      args: params,
    };

    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Failed to get token price: ${errorMessage}`);
    const response: LLMResponse<TokenPrice, TokenPriceParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
