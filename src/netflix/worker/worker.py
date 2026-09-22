import asyncio
import signal
import os
import logging
import logging.config
from bullmq import Worker
from utils.job_handler import job_handler

# Define LOGGING configuration
LOG_LEVEL = logging.DEBUG

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {
            'level': LOG_LEVEL,
            'class': 'logging.StreamHandler',
        },
    },
    'loggers': {
        '': {  # Root logger
            'handlers': ['console'],
            'level': LOG_LEVEL,
            'propagate': False,
        },
        'boto3': {
            'level': logging.WARNING,
        },
        'botocore': {
            'level': logging.WARNING,  # or logging.ERROR to suppress more
        },
    },
}

# Setup logging
logging.config.dictConfig(LOGGING)
logger = logging.getLogger()

# Get environment variables
redis_host = os.getenv('REDIS_HOST', 'redis-service')
redis_port = int(os.getenv('REDIS_PORT', 6379))

async def main():
    # Create an event that will be triggered for shutdown
    shutdown_event = asyncio.Event()

    def signal_handler(signal, frame):
        logger.info("Signal received, shutting down.")
        shutdown_event.set()

    # Assign signal handlers to SIGTERM and SIGINT
    signal.signal(signal.SIGTERM, signal_handler)
    signal.signal(signal.SIGINT, signal_handler)

    logger.info("Starting worker...")

    # Create a worker to process jobs from 'my_queue'
    worker = Worker('Netflix', job_handler, {
                    'connection': f"redis://{redis_host}:{redis_port}"})

    # Log that the worker has started and is waiting for jobs
    logger.info("Worker is now running and waiting for jobs...")
    worker.on('completed', lambda job, return_value: logger.info(
        f"Job {job.id} completed"))
    worker.on('failed', lambda job, err: logger.error(
        f"Job {job.id} failed with error: {err}"))
    worker.on('stalled', lambda job: logger.warning(
        f"Job {job.id} has stalled"))
    worker.on('error', lambda err: logger.error(
        f"Worker encountered an error: {err}"))
    worker.on('closing', lambda: logger.info("Worker is closing..."))

    try:
        # Wait until the shutdown event is set
        await shutdown_event.wait()
    finally:
        # Close the worker
        logger.info("Cleaning up worker...")
        await worker.close()
        logger.info("Worker shut down successfully.")

if __name__ == "__main__":
    asyncio.run(main())
