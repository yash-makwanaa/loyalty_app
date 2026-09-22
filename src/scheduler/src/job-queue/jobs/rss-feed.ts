import { logger, topicsRegistry } from '@cashoco/shared';
import { getQueue } from '../queue';
import TOPICS from '../../kafka/config';
import { JOB_ORIGIN, JOB_TYPES } from '../../utils';

async function addCreateRSSFeedJob() {
  const queue = getQueue();
  const job = await queue.add(
    JOB_TYPES.CREATE_RSS_FEED,
    {
      origin: JOB_ORIGIN.SYSTEM,
      topic: TOPICS.SCHEDULER,
      eventType: topicsRegistry[TOPICS.SCHEDULER].produce_create_rss_feed(),
    },
    {
      repeat: {
        every: 5 * 60 * 1000,
      },
    },
  );
  logger.info(`Job for rss feed added successfully: ${JSON.stringify(job)}`);
}
export default addCreateRSSFeedJob;
addCreateRSSFeedJob();
