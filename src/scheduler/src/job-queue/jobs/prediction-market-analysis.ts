import { logger, topicsRegistry } from '@cashoco/shared';
import { getQueue } from '../queue';
import TOPICS from '../../kafka/config';
import { JOB_ORIGIN, JOB_TYPES } from '../../utils';

async function addPredictionMarketAnalysisJob() {
  const queue = getQueue();
  const job = await queue.add(
    JOB_TYPES.PREDICTION_MARKET_ANALYSIS,
    {
      origin: JOB_ORIGIN.SYSTEM,
      topic: TOPICS.SCHEDULER,
      eventType: topicsRegistry[TOPICS.SCHEDULER].produce_prediction_market_analysis(),
    },
    {
      repeat: {
        pattern: '0 59 23 * * *',
      },
    },
  );
  logger.info(`Job for prediction market analysis added successfully: ${JSON.stringify(job)}`);
}
export default addPredictionMarketAnalysisJob;
addPredictionMarketAnalysisJob();
