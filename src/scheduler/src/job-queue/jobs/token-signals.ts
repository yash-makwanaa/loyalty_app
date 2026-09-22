import { logger, topicsRegistry } from '@cashoco/shared';
import { getQueue } from '../queue';
import TOPICS from '../../kafka/config';
import { JOB_ORIGIN, JOB_TYPES } from '../../utils';

async function addCreateTokenSignalJob() {
  const queue = getQueue();
  const job = await queue.add(
    JOB_TYPES.GENERATE_TOKEN_SIGNALS,
    {
      origin: JOB_ORIGIN.SYSTEM,
      topic: TOPICS.SCHEDULER,
      eventType: topicsRegistry[TOPICS.SCHEDULER].produce_generate_token_signals(),
    },
    {
      repeat: {
        every: 6 * 60 * 60 * 1000,
      },
    },
  );
  logger.info(`Job for active bonus added successfully: ${JSON.stringify(job)}`);
}
export default addCreateTokenSignalJob;
addCreateTokenSignalJob();
