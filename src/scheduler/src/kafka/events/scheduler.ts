import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';

@registerTopic(TOPICS.SCHEDULER)
class Scheduler {
  static produce_amazon_timer_exceeded() {
    return 'AMAZON_TIMER_EXCEEDED';
  }
  static produce_gmail_timer_exceeded() {
    return 'GMAIL_TIMER_EXCEEDED';
  }
  static produce_flipkart_timer_exceeded() {
    return 'FLIPKART_TIMER_EXCEEDED';
  }
  static produce_twitter_timer_exceeded() {
    return 'TWITTER_TIMER_EXCEEDED';
  }
  static produce_discord_timer_exceeded() {
    return 'DISCORD_TIMER_EXCEEDED';
  }
  static produce_takeout_timer_exceeded() {
    return 'TAKEOUT_TIMER_EXCEEDED';
  }
  static produce_evaluate_active_bonus() {
    return 'EVALUATE_ACTIVE_BONUS';
  }
  static produce_update_vouchers() {
    return 'UPDATE_VOUCHERS';
  }
  static produce_invoke_reminder() {
    return 'INVOKE_REMINDER';
  }
  static produce_check_alert() {
    return 'CHECK_ALERT';
  }
  static produce_create_daily_insights() {
    return 'CREATE_DAILY_INSIGHTS';
  }
  static produce_create_cmc_global_metric() {
    return 'CREATE_CMC_GLOBAL_METRIC';
  }
  static produce_create_rss_feed() {
    return 'CREATE_RSS_FEED';
  }
  static produce_generate_token_signals() {
    return 'GENERATE_TOKEN_SIGNALS';
  }
  static produce_prediction_market_analysis() {
    return 'PREDICTION_MARKET_ANALYSIS';
  }
}

export default Scheduler;
