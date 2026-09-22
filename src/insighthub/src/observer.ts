import 'module-alias/register';
import { logger } from '@cashoco/shared';
import connectDB from './database';
import { WalletTracker } from './services';

async function main() {
  try {
    await connectDB()
    const walletTracker = new WalletTracker();
    await walletTracker.start();

    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('Received SIGTERM signal. Shutting down observer...');
      walletTracker.stop();
      process.exit(0);
    });

    process.on('SIGINT', () => {
      logger.info('Received SIGINT signal. Shutting down observer...');
      walletTracker.stop();
      process.exit(0);
    });
  } catch (error) {
    logger.error(`Error starting observer: ${error}`);
    process.exit(1);
  }
}

main();
