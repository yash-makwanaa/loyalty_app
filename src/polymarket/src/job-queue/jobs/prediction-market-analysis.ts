import { JOB_TYPES } from '../../utils/constants';
import { getQueue } from '../queue';

async function addPredictionMarketAnalysisJob() {
  const queue = getQueue();
  queue.add(JOB_TYPES.PREDICTION_MARKET_ANALYSIS, {
    log: 'server start',
  });
}
export default addPredictionMarketAnalysisJob;
addPredictionMarketAnalysisJob();
