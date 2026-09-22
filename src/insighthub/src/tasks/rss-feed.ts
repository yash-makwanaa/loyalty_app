import { RSSFeed } from '../models';
import { getLatestNews, llmCall } from '../services';
import { rssKeywordPrompt } from './system-prompt';

export async function persistRSSFeddToDB() {
  const news = await getLatestNews();
  const keywordResponse = await llmCall(
    JSON.stringify(
      news.map((x) => {
        return x.title;
      }),
    ),
    rssKeywordPrompt,
  );
  const keywords = JSON.parse(keywordResponse);
  const rssFeed = news.map((item, idx) => ({
    ...item,
    keywords: keywords[idx] ?? [],
  }));

  try {
    await RSSFeed.insertMany(rssFeed, { ordered: false });
  } catch (error: any) {
    if (error.code !== 11000) {
      throw new Error(error);
    }
  }
}
