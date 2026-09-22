import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getToDosAction } from '../../actions';

export class GetToDosTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getUserTodos',
      description: 'Get all the lists for the user.',
      schema: z.object({}),
      func: async (input:any, callbackManager: any, config: any) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await getToDosAction({ userId }));
      },
    });
  }
}
