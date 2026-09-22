import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { sendMailAction } from '../../actions';

export class SendMailTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'sendMail',
      description: 'Send an email on behalf of the user',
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
        return JSON.stringify(await sendMailAction({ userId, to, subject, body }));
      },
    });
  }
}
