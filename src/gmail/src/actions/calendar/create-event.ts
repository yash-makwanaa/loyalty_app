import { logger } from '@cashoco/shared';
import { GoogleService } from '../../services';
import { validateUser } from '../../utils/validate-user';
import { LLMResponse } from '../../utils/interfaces';

interface CreateCalendarEventParams {
  userId: string;
  timezone: string;
  summary: string;
  description: string;
  startDate: string;
  endDate: string;
  participants: string[];
}

export async function createCalendarEventAction(
  params: CreateCalendarEventParams,
): Promise<LLMResponse<string, CreateCalendarEventParams>> {
  const { userId, timezone, summary, description, startDate, endDate, participants } = params;
  try {
    const googleService = new GoogleService();
    const { accessToken } = await validateUser(userId as string);
    const result = await googleService.createCanlendarEvent({
      accessToken: accessToken!,
      summary,
      startDate,
      endDate,
      description,
      participants,
      timezone,
    });
    return { success: true, result: JSON.stringify(result), args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call createCalendar: ${errorMessage}`);
    return { success: false, error: errorMessage, args: params };
  }
}
