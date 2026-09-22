import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { addReminderAction } from '../../actions';

export class AddReminderTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'addReminder',
      description: 'Create a reminder for the user.',
      schema: z.object({
        title: z.string().describe('The title for the reminder'),
        content: z
          .string()
          .describe(
            'The content for the reminder. If user havent provided any content, automatically create a one liner based on the title.',
          ),
        scheduleDateTime: z.string().describe(
          `The exact date and time when the reminder will trigger for the first time.
                  - If the reminder is **one-time**, this is the only execution time.
                  - If the reminder is **recurring**, this marks the first future occurrence, ensuring it does not start immediately. The first execution should be **now + interval time**`,
        ),
        repeatPattern: z.string().describe(
          `Provide the reminder time in **UTC format** and convert it into the appropriate repeat pattern based on the user's request.
                  
                  The repeat pattern consists of six fields: * * * * * *  
                  - 1st *: Second (0 - 59, optional)  
                  - 2nd *: Minute (0 - 59)  
                  - 3rd *: Hour (0 - 23)  
                  - 4th *: Day of the month (1 - 31, 'L' for the last day of the month)  
                  - 5th *: Month (1 - 12)  
                  - 6th *: Day of the week (0 - 7, 1L - 7L, where 0 or 7 represents Sunday)  
    
                  ### **Handling One-Time and Recurring Reminders**  
                  1. If the reminder is **one-time**, generate a **specific execution time**:
                    - Convert the given time into UTC.  
                    - Construct a **repeat pattern** that runs at the specified date-time.  
    
                  2. If the reminder is **recurring**, apply the **'*/X' interval notation**:
    
                  3. Ensure the final pattern follows **UTC time** for accurate scheduling.  `,
        ),
        maxIterations: z.number().describe(
          `- If the user wants a one-time reminder, set this value to '1'.  
                 - If the user wants the reminder to repeat indefinitely, set this to '-1' (or use a predefined maximum limit).
                  otherwise the number of times it needs to be repeated according user's requirement.`,
        ),
        cooldownPeriodInSeconds: z
          .number()
          .describe(`Get the difference in seconds between two iterations.`),
      }),
      func: async (
        {
          title,
          scheduleDateTime,
          content,
          maxIterations,
          repeatPattern,
          cooldownPeriodInSeconds,
        }: {
          title: string;
          content: string;
          repeatPattern: string;
          maxIterations: number;
          scheduleDateTime: string;
          cooldownPeriodInSeconds: number;
        },
        callbackManager: any,
        config: any,
      ) => {
        const userId = config?.metadata?.userId;
        const trackerId = config?.metadata?.trackerId;
      },
    });
  }
}
