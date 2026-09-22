import { IEvent, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { updateDbVoucherRecords } from '../../vouchers';

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static async consume_update_vouchers(message: IEvent) {
    await updateDbVoucherRecords();
  }
}

export default Scheduler;
