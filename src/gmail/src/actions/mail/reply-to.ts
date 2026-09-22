import { logger } from '@cashoco/shared';
import { GoogleService } from '../../services';
import { validateUser } from '../../utils/validate-user';
import { LLMResponse } from '../../utils/interfaces';

interface ReplyToEmailParmas {
  userId: string;
  to: string;
  subject: string;
  body: string;
}

export async function replyToEmailAction(
  params: ReplyToEmailParmas,
): Promise<LLMResponse<string, ReplyToEmailParmas>> {
  const { userId, to, subject, body } = params;
  try {
    const googleService = new GoogleService();
    const { accessToken } = await validateUser(userId as string);
    const result = await googleService.replyToEmail({
      accessToken: accessToken!,
      to,
      subject,
      body,
    });
    return { success: true, result: JSON.stringify(result), args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call replyToEmail: ${errorMessage}`);
    return { success: false, error: errorMessage, args: params };
  }
}
