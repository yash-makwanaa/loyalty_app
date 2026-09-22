import { logger, topicsRegistry } from '@cashoco/shared';
import { getQueue } from '../queue';
import TOPICS from '../../kafka/config';
import { JOB_ORIGIN, JOB_TYPES } from '../../utils';

async function createAlertCheckJob() {
  const queue = getQueue();
  const job = await queue.add(
    JOB_TYPES.CHECK_ALERTS,
    {
      origin: JOB_ORIGIN.SYSTEM,
      topic: TOPICS.SCHEDULER,
      eventType: topicsRegistry[TOPICS.SCHEDULER].produce_check_alert(),
    },
    {
      repeat: {
        every: 60000,
      },
    },
  );
  logger.info(`Job for trigger alerts added successfully: ${JSON.stringify(job)}`);
}
export default createAlertCheckJob;
createAlertCheckJob();
