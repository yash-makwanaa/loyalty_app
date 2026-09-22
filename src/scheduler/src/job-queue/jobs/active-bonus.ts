import { logger, topicsRegistry } from '@cashoco/shared';
import { getQueue } from '../queue';
import TOPICS from '../../kafka/config';
import { JOB_ORIGIN, JOB_TYPES } from '../../utils';

async function addActiveBonusJob() {
  const queue = getQueue();
  const job = await queue.add(
    JOB_TYPES.ACTIVE_BONUS,
    {
      origin: JOB_ORIGIN.SYSTEM,
      topic: TOPICS.SCHEDULER,
      eventType: topicsRegistry[TOPICS.SCHEDULER].produce_evaluate_active_bonus(),
    },
    {
      repeat: {
        pattern: '0 59 23 * * *',
      },
    },
  );
  logger.info(`Job for active bonus added successfully: ${JSON.stringify(job)}`);
}
export default addActiveBonusJob;
addActiveBonusJob();
