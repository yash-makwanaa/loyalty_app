import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getRemindersAction } from '../../actions';

export class GetRemindersTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getReminders',
      description: 'Get all reminders for the user.',
      schema: z.object({}),
      func: async (input:any, callbackManager: any, config: any) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await getRemindersAction({ userId }));
      },
    });
  }
}
