import boto3
import os
import logging
from shared.decorators import singleton

logger = logging.getLogger()

@singleton
class S3Client:
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=os.getenv('AWS_S3_ACCESS_KEY_ID'),
            aws_secret_access_key=os.getenv('AWS_S3_SECRET_ACCESS_KEY'),
            region_name=os.getenv('AWS_REGION')
        )
        self.bucket = os.getenv('AWS_BUCKET_DATA_RECORD')

    async def upload_to_s3(self, file, user_id, profile_id):
        try:
            file_name = f"netflix/{user_id}/{profile_id}.csv"
            file_bytes = file['csv'].encode('utf-8')
            self.s3_client.put_object(
                Bucket=self.bucket,
                Key=file_name,
                Body=file_bytes,
                ContentType='text/csv'
            )
            logger.info(f"File {file_name} uploaded successfully to S3")
        except Exception as e:
            logger.error(f"Error uploading file: {e}")
            raise Exception('Error while uploading file to S3')
