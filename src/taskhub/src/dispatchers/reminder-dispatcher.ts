import { logger, singleton } from '@cashoco/shared';
import { UserReminder } from '../models';
import { INTENT_TYPES } from '../utils/constants';
import { BaseDispatcher } from './base-dispatcher';

@singleton
export class ReminderDispatcher extends BaseDispatcher<string> {
  public async execute(reminderId: string) {
    try {
      const userReminder = await this.getReminder(reminderId);
      if (userReminder.length <= 0) {
        throw new Error(`No reminder found with id: ${reminderId} to execute `);
      }
      const { access_token, thread_id } = await this.getAuthToken(
        userReminder[0].userId,
        userReminder[0].metadata.userInfo,
      );
      const langgraphClient = this.getLGClient(access_token);
      let message;
      if (userReminder[0].metadata.intent === INTENT_TYPES.NOTIFY) {
        message = `send notification to topic:${userReminder[0].userId}, title: ${userReminder[0].userMessage} content ${userReminder[0].content}.`;
      } else if (userReminder[0].metadata.intent === INTENT_TYPES.ACTION) {
        message = userReminder[0].content;
      } else {
        throw new Error(`Action type : ${userReminder[0].metadata.intent} is not supported`);
      }
      const success = await this.threadRun(message, thread_id, langgraphClient);
      if (success) {
        await this.updateReminder(reminderId, true);
      } else {
        throw new Error(
          `Reminder execution failed, check logs for more info for thread_id: ${thread_id} , user_id: ${userReminder[0].userId}`,
        );
      }
    } catch (error: any) {
      await this.updateReminder(reminderId);
      const errorMessage = error.message || String(error);
      logger.error(`Error executing reminder: ${errorMessage}`);
    }
  }

  private async updateReminder(reminderId: string, success = false) {
    await UserReminder.aggregate([
      { $match: { id: reminderId } },
      {
        $set: {
          currentIterations: { $add: ['$currentIterations', 1] },
          scheduleDateTime: {
            $cond: {
              if: {
                $or: [
                  { $eq: ['$repeat.maxIterations', -1] },
                  { $lt: ['$currentIterations', { $subtract: ['$repeat.maxIterations', 1] }] },
                ],
              },
              then: {
                $dateAdd: {
                  startDate: '$scheduleDateTime',
                  unit: 'second',
                  amount: '$repeat.cooldownPeriodInSeconds',
                },
              },
              else: '$scheduleDateTime',
            },
          },
          successIterations: {
            $cond: {
              if: success,
              then: { $add: ['$successIterations', 1] },
              else: '$successIterations',
            },
          },
        },
      },
      {
        $merge: {
          into: 'userreminders',
          whenMatched: 'merge',
          whenNotMatched: 'discard',
        },
      },
    ]);
  }

  private async getReminder(reminderId: string): Promise<
    {
      id: string;
      userId: string;
      content: string;
      userMessage: string;
      metadata: {
        intent: string;
        userInfo: {
          phone_number: string;
          country_code: string;
          timezone: string;
          device_id: string;
        };
      };
    }[]
  > {
    return await UserReminder.aggregate([
      { $match: { id: reminderId } },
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
          content: 1,
          userMessage: '$todoDetails.name',
          metadata: '$todoDetails.metadata',
        },
      },
    ]);
  }
}
