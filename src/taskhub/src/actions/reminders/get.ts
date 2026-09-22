import { logger } from '@cashoco/shared';
import { UserReminder } from '../../models';
import { LLMResponse } from '../../utils/interfaces';

interface GetReminderParams {
  userId: string;
}

interface Reminder {
  id: string;
  userId: string;
  todoId: string;
  scheduleDateTime: string;
  content: string;
  todoName: string;
}

export async function getRemindersAction(params: GetReminderParams) {
  const { userId } = params;
  try {
    logger.info(`Fetching reminders for user: ${userId}`);
    const reminders = await UserReminder.aggregate([
      { $match: { userId: userId } },
      {
        $lookup: {
          from: 'usertodos',
          localField: 'todoId',
          foreignField: 'id',
          as: 'todoDetails',
        },
      },
      { $unwind: '$todoDetails' },
      {
        $project: {
          _id: 0,
          id: 1,
          userId: 1,
          todoId: 1,
          scheduleDateTime: 1,
          content: 1,
          todoName: '$todoDetails.name',
        },
      },
      { $sort: { scheduleDateTime: 1 } },
    ]);
    const response: LLMResponse<Reminder[], GetReminderParams> = {
      success: true,
      result: reminders,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call getReminders: ${errorMessage}`);
    const response: LLMResponse<Reminder[], GetReminderParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
