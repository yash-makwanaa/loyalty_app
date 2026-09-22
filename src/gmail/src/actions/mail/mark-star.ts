import { logger } from '@cashoco/shared';
import { GoogleService } from '../../services';
import { validateUser } from '../../utils/validate-user';
import { LLMResponse } from '../../utils/interfaces';

interface MarkStarParams {
  userId: string;
}

export async function markStarAction(
  params: MarkStarParams,
): Promise<LLMResponse<string, MarkStarParams>> {
  const { userId } = params;
  try {
    const googleService = new GoogleService();
    const { accessToken } = await validateUser(userId as string);
    const result = await googleService.markStar({ accessToken: accessToken! });
    return { success: true, result: JSON.stringify(result), args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call markStar: ${errorMessage}`);
    return { success: false, error: errorMessage, args: params };
  }
}
