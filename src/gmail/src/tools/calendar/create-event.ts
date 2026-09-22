import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { createCalendarEventAction } from '../../actions';

export class CreateCalendarEventTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'createCanlendarEvent',
      description: 'Create an calendar event for the customer.',
      schema: z.object({
        summary: z.string().describe('Summary of the event'),
        description: z
          .string()
          .describe(
            'The event description. If user havent provided any description, automatically create it based on the summary.',
          ),
        startDate: z
          .string()
          .describe(
            "The start date and time of the event in ISO 8601 format (e.g., '2025-01-06T10:00:00Z').",
          ),
        endDate: z
          .string()
          .describe(
            "The end date and time of the event in ISO 8601 format (e.g., '2025-01-06T10:00:00Z').",
          ),
        participants: z
          .array(z.string())
          .describe(
            "The end date and time of the event in ISO 8601 format (e.g., '2025-01-06T10:00:00Z').",
          ),
      }),
      func: async (
        {
          summary,
          description,
          startDate,
          endDate,
          participants,
        }: {
          summary: string;
          description: string;
          startDate: string;
          endDate: string;
          participants: string[];
        },
        callbackManager: any,
        config: any,
      ) => {
        const userId = config?.metadata?.userId;
        const timezone = config?.metadata?.timezone;
        return JSON.stringify(
          await createCalendarEventAction({
            userId,
            timezone,
            summary,
            description,
            startDate,
            endDate,
            participants,
          }),
        );
      },
    });
  }
}
