import { JOB_TYPES } from '../../utils/constants';
import { getQueue } from '../queue';

async function addCreateDailyInsightsJob() {
  const queue = getQueue();
  queue.add(JOB_TYPES.CREATE_DAILY_INSIGHTS, {
    log: 'server start',
  });
}
export default addCreateDailyInsightsJob;
addCreateDailyInsightsJob();
