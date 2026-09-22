import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { summarizeEmailsAction } from '../../actions';
export class SummarizeEmailsTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'summarizeEmails',
      description: "Summarize todays's emails for the customer.",
      schema: z.object({}),
      func: async (input, callbackManager: any, config: any) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await summarizeEmailsAction({ userId }));
      },
    });
  }
}
