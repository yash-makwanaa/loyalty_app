import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { replyToEmailAction } from '../../actions';

export class ReplyToEmailTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'replyToEmail',
      description: 'reply to the latest email on behalf of the customer.',
      schema: z.object({
        to: z.string().describe("The recipient's email"),
        subject: z
          .string()
          .describe(
            'The email subject to send. If user havent provided any subject, automatically create it based on the body.',
          ),
        body: z.string().describe('The email body to send'),
      }),
      func: async (
        { to, subject, body }: { to: string; subject: string; body: string },
        callbackManager: any,
        config: any,
      ) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await replyToEmailAction({ userId, to, subject, body }));
      },
    });
  }
}
