import TOPICS from '../config';
import { IEvent, logger, registerTopic } from '@cashoco/shared';
import { UserAlert, UserToDo } from '../../models';
import { ALERT_STATUS, CONSTANTS } from '../../utils/constants';

@registerTopic(TOPICS.WEB3)
class Web3 {
  static async consume_create_alert(message: IEvent) {
    try {
      const { user_id, token_ticker, target_price, alert_type, action } = message.data;
      const options = {
        upsert: true,
        new: true,
      };
      const parentTodo = await UserToDo.findOneAndUpdate(
        { userId: user_id, name: CONSTANTS.CRYPTO_LIST, parentId: null },
        {},
        options,
      );
      const userTodo = await UserToDo.findOneAndUpdate(
        { userId: user_id, name: action, parentId: parentTodo!.id },
        {},
        options,
      );
      await UserAlert.create({
        userId: user_id,
        tokenTicker: token_ticker,
        targetPrice: +target_price,
        alertType: alert_type,
        status: ALERT_STATUS.CREATED,
        todoId: userTodo!.id,
      });
    } catch (error) {
      logger.error(`Error creating alert: ${error}`);
    }
  }
  static async consume_alert_result(message: IEvent) {
    const { alert_id, success } = message.data;
    await UserAlert.findOneAndUpdate(
      { id: alert_id },
      { status: success ? ALERT_STATUS.COMPLETED : ALERT_STATUS.FAILED },
    );
  }
}

export default Web3;
