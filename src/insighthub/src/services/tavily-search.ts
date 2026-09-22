import { logger } from '@cashoco/shared';
import { tavily } from '@tavily/core';

export async function tavilySearch(query: string) {
  try {
    const client = tavily({ apiKey: process.env.TAVILY_API_KEY });
    const response = await client.search((query = query), {
      searchDepth: 'advanced',
      topic: 'general',
      days: 7,
      chunksPerSource: 3,
      includeRawContent: 'text',
      maxResults:5
    });
    return response.results.map((result) => {
      return result.content;
    });
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.info(`Error while performing tavily search ${errorMessage}`);
    return [''];
  }
}
