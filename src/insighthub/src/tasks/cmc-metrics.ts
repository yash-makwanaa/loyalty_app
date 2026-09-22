import { CMCMetrics } from '../models';
import { CoinMarketCap } from '../services';

export async function persistCMCMetricsToDB() {
  const cmcService = new CoinMarketCap();
  const globalMetricsData = await cmcService.getMarketCapMetrics();
  const greedAndFearData = await cmcService.getFearAndGreed();
  const marketCap = globalMetricsData.data.quote.USD.total_market_cap;
  const marketCapChange =
    globalMetricsData.data.quote.USD.total_market_cap_yesterday_percentage_change;
  const btcDominance = globalMetricsData.data.btc_dominance;
  const btcDominanceChange = globalMetricsData.data.btc_dominance_24h_percentage_change;
  const fearGreed = greedAndFearData.data[0].value;
  const fearGreedChange =
    ((greedAndFearData.data[0].value - greedAndFearData.data[1].value) /
      greedAndFearData.data[1].value) *
    100;
  const options = {
    upsert: true,
    new: true,
    setDefaultsOnInsert: true,
  };
  await CMCMetrics.findOneAndUpdate(
    {},
    {
      marketCap,
      marketCapChange,
      btcDominance,
      btcDominanceChange,
      fearGreed,
      fearGreedChange,
    },
    options,
  );
}
