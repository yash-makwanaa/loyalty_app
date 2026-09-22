import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { UserReminder } from '../../models';
import TOPICS from '../../kafka/config';
import { LLMResponse } from '../../utils/interfaces';

interface DeleteReminderParams {
  id: string;
  userId: string;
  trackerId: string;
}

export async function deleteReminderAction(params: DeleteReminderParams) {
  const { id, userId, trackerId } = params;
  try {
    const kafkaProducer = KafkaProducer.getInstance(process.env.KAFKA_BROKER!.split(','));
    logger.info(`deleting reminder for user: ${userId}`);

    const userReminder = await UserReminder.findOneAndDelete({
      id: id,
    });
    if (userReminder) {
      const kafkaEvent: IEvent = {
        event_type: topicsRegistry[TOPICS.TASK_HUB].produce_delete_reminder(),
        data: {
          userId: userId,
          trackerId: trackerId,
          accountId: userId,
          reminderId: userReminder.id,
        },
      };
      kafkaProducer.sendMessage(TOPICS.TASK_HUB, kafkaEvent);
    }
    const response: LLMResponse<string, DeleteReminderParams> = {
      success: true,
      result: 'reminder deleted successfully',
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call deleteReminder: ${errorMessage}`);
    const response: LLMResponse<string, DeleteReminderParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
