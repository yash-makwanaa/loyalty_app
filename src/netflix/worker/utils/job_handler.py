import logging
import base64
import json
import os
import gzip
import pandas as pd
from io import StringIO
from utils.s3_client import S3Client
from shared.broker import IEvent,KafkaProducer
logger = logging.getLogger()

kafka_broker = os.getenv('KAFKA_BROKER', 'kafka-service:9092')

KAFKA_PRODUCER_INSTANCE = KafkaProducer(kafka_broker)

async def job_handler(job, job_token):
    try:
        job_id = job.id
        data = job.data
        user_id = data['userId']
        account_id = data['accountId']
        profile_id = data['profileId']
        tracker_id = data['trackerId']
        file = data.get('file', None)
        end_of_scrape = data['endOfScrape']
        logger.info(f"Processing job {job_id}")

        watch_data = ''
        if file:
            decoded_file = base64.b64decode(file)
            decompressed_file = gzip.decompress(decoded_file).decode()
            file_content = json.loads(decompressed_file)
            try:
                s3_client = S3Client()
                await s3_client.upload_to_s3(file_content, user_id, profile_id)
            except Exception as e:
                raise Exception('Error while uploading file to s3')

            df = pd.read_csv(StringIO(file_content['csv']))

            # Convert 'Date' column to datetime
            df['Date'] = pd.to_datetime(df['Date'], format='%d/%m/%y')

            # Extract 'Month' and 'Year' from the Date
            df['Month'] = df['Date'].dt.month
            df['Year'] = df['Date'].dt.year

            # Create 'Month-Year' column for grouping
            df['month-year'] = df['Date'].dt.to_period('M')

            # Group by 'Month-Year' and count unique titles watched each month
            monthly_watch_total = df.groupby(
                'month-year').size().reset_index(name='watch_count')

            watch_data = dict(zip(monthly_watch_total['month-year'].astype(str), monthly_watch_total['watch_count']))

        kafka_message = {
            'jobId': job_id,
            'insights': watch_data,
            'userId': user_id,
            'profileId': profile_id,
            'endOfScrape': end_of_scrape,
            'accountId': account_id,
            'trackerId': tracker_id
        }

        event_object = IEvent(
            'NETFLIX_JOB_INSIGHTS',
            kafka_message
        )
        KAFKA_PRODUCER_INSTANCE.send_message(
            'NETFLIX_CONNECTION',
            event_object
        )
    except Exception as e:
        kafka_message = {
            'jobId':job_id,
            **job.data,
            'error':f"failed with error: {e}"
        }

        event_object = IEvent(
            'NETFLIX_JOB_INSIGHTS_FAILED',
            kafka_message
        )
        KAFKA_PRODUCER_INSTANCE.send_message(
            'NETFLIX_CONNECTION',
            event_object
        )
        raise e
