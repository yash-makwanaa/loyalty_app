import 'module-alias/register';
import { logger } from '@cashoco/shared';
import { PriceTracker } from './services/price-tracker';

async function main() {
  try {
    const priceTracker = new PriceTracker();
    await priceTracker.start();

    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('Received SIGTERM signal. Shutting down observer...');
      priceTracker.stop();
      process.exit(0);
    });

    process.on('SIGINT', () => {
      logger.info('Received SIGINT signal. Shutting down observer...');
      priceTracker.stop();
      process.exit(0);
    });
  } catch (error) {
    logger.error(`Error starting observer: ${error}`);
    process.exit(1);
  }
}

main();
