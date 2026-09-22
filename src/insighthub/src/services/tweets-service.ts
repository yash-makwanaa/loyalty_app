import { logger } from '@cashoco/shared';

export async function getLatestTweets(): Promise<string[]> {
  const tweetStartTime = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  logger.info(`Fetching latest tweets for startdate ${tweetStartTime}`);
  const username = 'whalewatchalert';
  const encodedStartTime = encodeURIComponent(tweetStartTime);
  const query = `from:${username} -is:retweet -is:reply "whale just bought"`;
  const encodedQuery = encodeURIComponent(query);
  const apiUrl = `https://api.x.com/2/tweets/search/recent?query=${encodedQuery}&max_results=100&start_time=${encodedStartTime}`;
  try {
    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${process.env.TWITTER_BEARER_TOKEN}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch tweets ${response.statusText}`);
    }
    const tweets: any = [];
    const tweetsData = await response.json();
    if (Array.isArray(tweetsData.data)) {
      tweetsData.data.forEach((tweet: any) => {
        tweets.push(tweet.text);
      });
    }
    return tweets;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error fetching tweets for ${errorMessage}`);
    return [];
  }
}
