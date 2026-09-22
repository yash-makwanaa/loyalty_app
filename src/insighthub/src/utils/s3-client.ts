import { S3Client } from '@aws-sdk/client-s3';
import { singleton } from '@cashoco/shared';

@singleton
export class S3ClientSingleton extends S3Client {
  constructor() {
    super({
      region: process.env.AWS_REGION!,
      credentials: {
        accessKeyId: process.env.AWS_S3_ACCESS_KEY_PROD!,
        secretAccessKey: process.env.AWS_S3_SECRET_KEY_PROD!,
      },
    });
  }
}
