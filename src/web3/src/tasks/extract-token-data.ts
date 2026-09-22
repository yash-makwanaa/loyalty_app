import {
  getTokenInfo,
  getTokenOHLCV,
  getTokenTraders,
  getTokenHolders,
  getTokenTrades,
} from '../actions/birdeye';

interface TokenInfo {
  tokenName: string;
  tokenTicker: string;
  tokenAddress?: string;
  chain: string;
}
export class TokenDataExtractor {
  public async process(tokenInfo: TokenInfo) {
    return await this.extract(tokenInfo);
  }
  protected async extract(tokenInfo: TokenInfo) {
    const { chain, tokenAddress, tokenTicker } = tokenInfo;
    const infoParams = { chain, tokenAddress, tokenTicker };
    const ohlcv1dParams = {
      chain,
      tokenAddress,
      tokenTicker,
      intervalType: '1D',
      currency: 'usd',
      timeFrom: Math.floor(Date.now() / 1000) - 86400 * 30,
      timeTo: Math.floor(Date.now() / 1000),
    };
    const ohlcv15mParams = {
      chain,
      tokenAddress,
      tokenTicker,
      intervalType: '15m',
      currency: 'usd',
      timeFrom: Math.floor(Date.now() / 1000) - 86400 * 3,
      timeTo: Math.floor(Date.now() / 1000),
    };
    const tradesParams = { chain, tokenAddress, tokenTicker, limit: 10 };
    const tradersParams = { chain, tokenAddress, tokenTicker, limit: 10 };
    const holdersParams = { chain, tokenAddress, tokenTicker, limit: 10 };

    // Run all birdeye tools in parallel
    const [info, ohlcv1d, ohlcv15m, trades, traders, holders] = await Promise.all([
      getTokenInfo(infoParams).catch(() => {}),
      getTokenOHLCV(ohlcv1dParams).catch(() => []),
      getTokenOHLCV(ohlcv15mParams).catch(() => []),
      getTokenTrades(tradesParams).catch(() => []),
      getTokenTraders(tradersParams).catch(() => []),
      getTokenHolders(holdersParams).catch(() => []),
    ]);

    return {
      info,
      ohlcv1d,
      ohlcv15m,
      trades,
      traders,
      holders,
    };
  }
}
