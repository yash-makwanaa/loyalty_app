import { logger, singleton } from '@cashoco/shared';

@singleton
export class CoinMarketCap {
  private baseUrl = 'https://pro-api.coinmarketcap.com';
  private headers = { 'X-CMC_PRO_API_KEY': process.env.CMC_API_KEY! };
  private async apiCall(endpoint: string) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: this.headers,
    });
    if (!response.ok) {
      throw new Error(`Failed with status ${response.statusText}`);
    }
    const responseData = await response.json();
    return responseData;
  }

  public async getMarketCapMetrics() {
    try {
      return await this.apiCall('/v1/global-metrics/quotes/latest');
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      logger.info(`Error fetching Global metric from CMC : ${errorMessage}`);
    }
  }
  public async getFearAndGreed() {
    try {
      return await this.apiCall('/v3/fear-and-greed/historical?start=1&limit=2');
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      logger.info(`Error fetching Fear And Greed from CMC : ${errorMessage}`);
    }
  }
}
