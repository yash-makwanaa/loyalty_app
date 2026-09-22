import { registerTopic } from '@cashoco/shared';
import TOPICS from '../config';

@registerTopic(TOPICS.TASK_HUB)
class TashHub {
  static produce_add_reminder() {
    return 'ADD_REMINDER';
  }
  static produce_delete_reminder(){
    return 'DELETE_REMINDER'
  }
  static produce_trigger_alert() {
    return 'TRIGGER_ALERT';
  }
}

export default TashHub;
