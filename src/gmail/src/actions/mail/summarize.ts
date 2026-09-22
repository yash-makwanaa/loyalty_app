import { logger } from '@cashoco/shared';
import { DailySummary } from '../../tasks';
import { LLMResponse } from '../../utils/interfaces';

interface SummarizeMailsParams {
  userId: string;
}

export async function summarizeEmailsAction(
  params: SummarizeMailsParams,
): Promise<LLMResponse<string, SummarizeMailsParams>> {
  const { userId } = params;
  try {
    logger.info(`Summarizing emails for user: ${userId}`);
    const handler = new DailySummary();
    const result = await handler.executeBatches(userId);
    return { success: true, result, args: params };
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call summarizeEmails: ${errorMessage}`);
    return { success: false, error: errorMessage, args: params };
  }
}
