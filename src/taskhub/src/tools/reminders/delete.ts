import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { deleteReminderAction } from '../../actions';

export class DeleteReminderTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'deleteReminder',
      description: 'Delete a reminder for the user.',
      schema: z.object({
        id: z.string().describe('Id of the reminder'),
      }),
      func: async ({ id }: { id: string }, callbackManager: any, config: any) => {
        const userId = config?.metadata?.userId;
        const trackerId = config?.metadata?.trackerId;
        return JSON.stringify(await deleteReminderAction({ id, userId, trackerId }));
      },
    });
  }
}
