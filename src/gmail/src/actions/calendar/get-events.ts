import { logger } from '@cashoco/shared';
import { GoogleService } from '../../services';
import { validateUser } from '../../utils/validate-user';
import { LLMResponse } from '../../utils/interfaces';

interface GetCalendarEventsParams {
  userId: string;
}

export async function getCalendarEventsAction(
  params: GetCalendarEventsParams,
): Promise<LLMResponse<string, GetCalendarEventsParams>> {
  const { userId } = params;
  try {
    const googleService = new GoogleService();
    const { accessToken } = await validateUser(userId as string);
    const result = await googleService.getCalendarEvents({
      accessToken: accessToken!,
    });
    return { success: true, result: JSON.stringify(result), args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call getCalendarEvents: ${errorMessage}`);
    return { success: false, error: errorMessage, args: params };
  }
}
