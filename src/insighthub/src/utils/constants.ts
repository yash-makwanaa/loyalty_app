export enum JOB_TYPES {
  // input rss feed, whale-txs 24hrs, and creates a summary and audio
  CREATE_DAILY_INSIGHTS = 'CREATE_DAILY_INSIGHTS',

  // user triggered polymarket insight generation
  CREATE_POLYMARKET_INSIGHT = 'CREATE_POLYMARKET_INSIGHT',

  // user triggered token insights
  CREATE_TOKEN_INSIGHT = 'CREATE_TOKEN_INSIGHT',

  // system scheduled job for persisting cmc metrics
  CREATE_CMC_GLOBAL_METRIC = 'CREATE_CMC_GLOBAL_METRIC',

  // system scheduled job for persisting rss feed
  CREATE_RSS_FEED = 'CREATE_RSS_FEED',

  // system scheduled job for creating token signals on basis of whale-txsxs
  CREATE_TOKEN_SIGNAL = 'CREATE_TOKEN_SIGNAL',
}
export const RECONNECT_INTERVAL_IN_MS = 43200000;

export const ABLY_CHANNELS = {
  WHALE_TXS: 'common:whale-txs',
};
