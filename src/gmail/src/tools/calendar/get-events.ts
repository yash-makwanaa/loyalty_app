import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { getCalendarEventsAction } from '../../actions';
export class GetCalendarEventsTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'getCalendarEvents',
      description: "Fetch the upcomming events for the customer's calendar.",
      schema: z.object({}),
      func: async (input, callbackManager: any, config: any) => {
        const userId = config?.metadata?.userId;
        return JSON.stringify(await getCalendarEventsAction({ userId }));
      },
    });
  }
}
