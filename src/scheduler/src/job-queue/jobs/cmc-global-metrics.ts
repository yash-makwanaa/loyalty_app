import { logger, topicsRegistry } from '@cashoco/shared';
import { getQueue } from '../queue';
import TOPICS from '../../kafka/config';
import { JOB_ORIGIN, JOB_TYPES } from '../../utils';

async function addCreateCMCGlobalMetricsJob() {
  const queue = getQueue();
  const job = await queue.add(
    JOB_TYPES.CREATE_CMC_GLOBAL_METRIC,
    {
      origin: JOB_ORIGIN.SYSTEM,
      topic: TOPICS.SCHEDULER,
      eventType: topicsRegistry[TOPICS.SCHEDULER].produce_create_cmc_global_metric(),
    },
    {
      repeat: {
        pattern: '0 1 0 * * *',
      },
    },
  );
  logger.info(`Job for active bonus added successfully: ${JSON.stringify(job)}`);
}
export default addCreateCMCGlobalMetricsJob;
addCreateCMCGlobalMetricsJob();
