import { logger } from '@cashoco/shared';
import { LLMResponse } from '../../utils/interfaces';
import { DailyInsight, IDailyInsight } from '../../models';
import { randomUUID } from 'crypto';

export const getDailyInsightAction = async (): Promise<LLMResponse<string, {}>> => {
  try {
    logger.info(`Fetching daily news insigts`);
    const dailyInsight = await getDailyInsight();
    const response = {
      success: true,
      result: dailyInsight.summary,
      args: {},
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error creating alert: ${errorMessage}`);
    const response = {
      success: false,
      error: errorMessage,
      args: {},
    };
    return response;
  }
};

export async function getDailyInsight(): Promise<IDailyInsight> {
  const dailyInsight = await DailyInsight.find().sort({ createdAt: -1 }).limit(1).exec();
  if (!dailyInsight || dailyInsight.length === 0) {
    return {
      id: randomUUID(),
      summary: "Preparing today's summary for you, this won't take long. ",
      podcast: "",
      createdAt: new Date(),
      audioUrl:
        'https://fal-api-audio-uploads.s3.amazonaws.com/832547e5-8e24-4431-b1e3-358b7499cb9e.mp3',
      updatedAt: new Date(),
    };
  }
  dailyInsight[0].podcast = dailyInsight[0].podcast
    .replace(/Host 1:/g, '')
    .replace(/Host 2:/g, '')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .join('\n');
  return dailyInsight[0];
}
