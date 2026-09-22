import { Router } from 'express';
import ping from './ping';
import summary from './summary';
import transactions from './transactions';
import tokenInsight from './token-insight';
import globalMetrics from './global-metrics';
import rssFeed from './rss-feed';
import tokenSignals from './token-signals';
import marketInsights from './market-insight';

const router: Router = Router();

const enablePing = process.env.ENABLE_PING?.toLowerCase() === 'true';

if (enablePing) {
  router.use('/ping/', ping);
}

router.use('/summary', summary);

router.use('/crypto-feed', rssFeed);

router.use('/wallet-txs', transactions);

router.use('/token-insights', tokenInsight);

router.use('/token-signals', tokenSignals);

router.use('/global-metrics', globalMetrics);

router.use('/market-insights', marketInsights);

export default router;
