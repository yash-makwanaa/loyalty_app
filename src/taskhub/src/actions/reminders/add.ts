import { IEvent, KafkaProducer, logger, topicsRegistry } from '@cashoco/shared';
import { UserReminder, UserToDo } from '../../models';
import { CONSTANTS } from '../../utils/constants';
import TOPICS from '../../kafka/config';
import { LLMResponse } from '../../utils/interfaces';

interface AddReminderParams {
  userId: string;
  trackerId: string;
  title: string;
  intent: string;
  content: string;
  repeatPattern: string;
  maxIterations: number;
  scheduleDateTime: string;
  cooldownPeriodInSeconds: number;
  userInfo: {
    phone_number: string;
    country_code: string;
    timezone: string;
    device_id: string;
  };
}

export async function addReminderAction(params: AddReminderParams) {
  const {
    userId,
    trackerId,
    title,
    intent,
    content,
    repeatPattern,
    maxIterations,
    scheduleDateTime,
    cooldownPeriodInSeconds,
    userInfo,
  } = params;
  try {
    const kafkaProducer = KafkaProducer.getInstance(process.env.KAFKA_BROKER!.split(','));
    logger.info(`Adding reminder with title: ${title} for user: ${userId}`);
    const options = {
      upsert: true,
      new: true,
    };
    const parentTodo = await UserToDo.findOneAndUpdate(
      { userId: userId, name: CONSTANTS.DEFAULT_LIST, parentId: null },
      {},
      options,
    );
    const userTodo = await UserToDo.findOneAndUpdate(
      { userId: userId, name: title, parentId: parentTodo!.id, 'metadata.intent': intent },
      { metadata: { intent: intent, userInfo: userInfo } },
      options,
    );
    const userReminder = new UserReminder({
      todoId: userTodo!.id,
      scheduleDateTime: scheduleDateTime,
      content: content,
      userId: userId,
      repeat: {
        cooldownPeriodInSeconds: cooldownPeriodInSeconds,
        pattern: repeatPattern,
        maxIterations: maxIterations,
      },
    });
    const reminder = await userReminder.save();
    const kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.TASK_HUB].produce_add_reminder(),
      data: {
        userId: userId,
        trackerId: trackerId,
        accountId: userId,
        platform: CONSTANTS.PLATFORM_NAME,
        reminderId: reminder.id,
        cooldownPeriodInSeconds: cooldownPeriodInSeconds,
        repeatPattern: repeatPattern,
        maxIterations: maxIterations,
        title: title,
        content: content,
      },
    };
    kafkaProducer.sendMessage(TOPICS.TASK_HUB, kafkaEvent);
    const response: LLMResponse<string, AddReminderParams> = {
      success: true,
      result: 'reminder added successfully',
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call addReminder: ${errorMessage}`);
    const response: LLMResponse<string, AddReminderParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
