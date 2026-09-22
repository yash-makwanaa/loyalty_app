import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { markItemCompletedAction } from '../../actions';

export class MarkItemCompletedTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'markItemCompleted',
      description: 'Mark a list completed or an item of a list completd for the user.',
      schema: z.object({
        id: z.string().describe('id of the item or list to mark completed'),
      }),
      func: async ({ id }: { id: string }, callbackManager: any, config: any) => {
        return JSON.stringify(await markItemCompletedAction({ id }));
      },
    });
  }
}
