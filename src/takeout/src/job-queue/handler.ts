import { Job } from 'bullmq';
import { logger } from '@cashoco/shared';
import { JobStore } from './models';
import { S3ClientSingleton } from '../services';
import { PutObjectCommand } from '@aws-sdk/client-s3';

export async function jobHandler(job: Job): Promise<void> {
  const fileData = job.data.fileData;
  const mimetype = job.data.mimetype;
  const pathToS3 = job.data.pathToS3;
  const fileExists = job.data.fileExists;
  if (!fileExists) {
    const params = {
      Bucket: process.env.AWS_BUCKET_DATA_RECORD,
      Key: pathToS3,
      Body: Buffer.from(fileData, 'base64'),
      ContentType: mimetype,
    };
    try {
      const s3Client = new S3ClientSingleton();
      await s3Client.send(new PutObjectCommand(params));
      logger.info(`File uploaded successfully`);
    } catch (err) {
      logger.info('Error uploading file: ', err);
      throw new Error(`Error uploading file: ${JSON.stringify(err)}`);
    }
  }
}

export async function handleState(id: string, state: string, payload: object, trackerId?: string) {
  const jobEvent = new JobStore({
    jobId: id,
    jobState: state,
    payload: payload,
    createdAt: new Date(),
    trackerId: trackerId,
  });
  try {
    jobEvent.save();
  } catch (err) {
    logger.info(`error occured while adding job state :${err}`);
  }
}
