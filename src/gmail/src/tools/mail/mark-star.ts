import { DynamicStructuredTool } from 'langchain/tools';
import { markStarAction } from '../../actions';
import { z } from 'zod';

export class MarkStarTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'markStar',
      description: 'Mark an email as starred email for the customer.',
      schema: z.object({}),
      func: async (input, callbackManager: any, config: any) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await markStarAction({ userId }));
      },
    });
  }
}
