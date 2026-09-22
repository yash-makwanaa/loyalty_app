import { logger, topicsRegistry } from '@cashoco/shared';
import { getQueue } from '../queue';
import TOPICS from '../../kafka/config';
import { JOB_ORIGIN, JOB_TYPES } from '../../utils';

async function addUpdateVoucherJob() {
  const queue = getQueue();
  const job = await queue.add(
    JOB_TYPES.UPDATE_VOUCHERS,
    {
      origin: JOB_ORIGIN.SYSTEM,
      topic: TOPICS.SCHEDULER,
      eventType: topicsRegistry[TOPICS.SCHEDULER].produce_update_vouchers(),
    },
    {
      repeat: {
        pattern: '0 30 18 * * *',
      },
    },
  );
  logger.info(`Job for active bonus added successfully: ${JSON.stringify(job)}`);
}
export default addUpdateVoucherJob;
addUpdateVoucherJob();
