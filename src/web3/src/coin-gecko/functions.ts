import { singleton } from '@cashoco/shared';
import cache from '../utils/cache';
import { CG_BASE_URL } from '../utils';

@singleton
export class CoinGecko {
  private readonly headers = {
    accept: 'application/json',
    'x-cg-demo-api-key': process.env.COIN_GECKO_API_KEY!,
  };

  private async fetchFromCG(endpoint: string) {
    const url = CG_BASE_URL + endpoint;
    const options = { method: 'GET', headers: this.headers };

    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`CoinGecko API error: ${errorMessage}`);
    }
  }

  @cache('cgCoins', 43200)
  public async getCGCoins() {
    const coins = await this.fetchFromCG(
      '/api/v3/coins/markets/?vs_currency=usd&order=market_cap_desc&per_page=250',
    );
    return coins.reduce((acc: any, coin: any) => {
      acc[coin.symbol.toUpperCase()] = coin.id;
      return acc;
    }, {});
  }

  public async getCGTokenPrice(coinId: string): Promise<number> {
    const [coin] = await this.fetchFromCG(`/api/v3/coins/markets/?vs_currency=usd&ids=${coinId}`);
    if (!coin) {
      throw new Error(`Token with ID ${coinId} not found`);
    }
    return coin.current_price;
  }
}
