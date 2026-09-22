import 'module-alias/register';
import { logger } from '@cashoco/shared';
import connectDB from './database';
import { PolyMarketTracker } from './services';

async function main() {
  try {
    await connectDB();
    const polyMarketTracker = new PolyMarketTracker();
    await polyMarketTracker.start();

    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('Received SIGTERM signal. Shutting down observer...');
      polyMarketTracker.stop();
      process.exit(0);
    });

    process.on('SIGINT', () => {
      logger.info('Received SIGINT signal. Shutting down observer...');
      polyMarketTracker.stop();
      process.exit(0);
    });
  } catch (error) {
    logger.error(`Error starting observer: ${error}`);
    process.exit(1);
  }
}

main();
