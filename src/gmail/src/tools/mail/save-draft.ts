import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { saveDraftMailAction } from '../../actions';

export class SaveDraftMailTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'saveDraftMail',
      description: 'Save draft of an email for the customer.',
      schema: z.object({
        to: z.string().optional().describe("The recipient's email"),
        subject: z
          .string()
          .optional()
          .describe(
            'The email subject to send. If user havent provided any subject, automatically create it based on the body.',
          ),
        body: z.string().describe('The email body to send'),
      }),
      func: async (
        { to, subject, body }: { to?: string; subject?: string; body: string },
        callbackManager: any,
        config: any,
      ) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await saveDraftMailAction({ userId, to, subject, body }));
      },
    });
  }
}
