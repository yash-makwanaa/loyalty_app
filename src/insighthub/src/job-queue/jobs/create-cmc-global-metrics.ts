import { JOB_TYPES } from '../../utils/constants';
import { getQueue } from '../queue';

async function addCreateCMCGlobalMetricsJob() {
  const queue = getQueue();
  queue.add(JOB_TYPES.CREATE_CMC_GLOBAL_METRIC, {
    log: 'server start',
  });
}
export default addCreateCMCGlobalMetricsJob;
addCreateCMCGlobalMetricsJob();
