import { logger } from '@cashoco/shared';
import Parser from 'rss-parser';
export interface RSSFeedData {
  content: string;
  title: string;
  link: string;
}
export async function getLatestNews(): Promise<RSSFeedData[]> {
  try {
    logger.info('Fetching latest news from rss feeds');
    const news: any = [];
    const rssUrls = [
      'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
      'https://rss.nytimes.com/services/xml/rss/nyt/US.xml',
      'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml',
      'https://www.espn.com/espn/rss/news',
    ];
    const parser = new Parser();
    for (const url of rssUrls) {
      const feed = await parser.parseURL(url);
      feed.items.forEach((item: any) => {
        news.push({
          content: item.contentSnippet,
          title: item.title,
          link: item.link,
          createdAt: item.isoDate,
        });
      });
    }
    return news;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching tweets for ${errorMessage}`);

    return [];
  }
}
