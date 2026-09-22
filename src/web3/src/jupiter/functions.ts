import { singleton } from '@cashoco/shared';
import cache from '../utils/cache';

@singleton
export class JupiterDex {
  @cache('jupiterTokens', 3600)
  async getListedTokensMap() {
    const response = await fetch('https://tokens.jup.ag/tokens?tags=verified');
    if (!response.ok) {
      throw new Error('Failed to fetch trending tokens');
    }
    const addressToInfo: any = {};
    const tickerToAddresses: any = {};
    const tokens: any = await response.json();
    for (const token of tokens) {
      const ticker = (token.symbol as string).toUpperCase();
      if (!addressToInfo[token.address]) {
        addressToInfo[token.address] = {
          name: token.name,
          ticker: ticker,
          decimals: token.decimals,
          logo: token.logoURI,
        };
      }
      if (!tickerToAddresses[ticker]) {
        tickerToAddresses[ticker] = [];
      }
      tickerToAddresses[ticker].push(token.address);
    }
    return {
      tickerToAddresses,
      addressToInfo,
    };
  }

  async getTokenPrices(tokenIds: string[], vsToken?: string) {
    let url = `https://api.jup.ag/price/v2?ids=${tokenIds.join(',')}`;
    if (vsToken) {
      url += `&vsToken=${vsToken}`;
    }
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const result = await response.json();
    return result.data;
  }
}
