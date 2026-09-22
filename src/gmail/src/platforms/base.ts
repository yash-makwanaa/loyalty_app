import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { logger } from '@cashoco/shared';
import { createHash } from 'crypto';
import { QueryParams } from '../job-queue/interfaces';
import { GmailAccount, IGmailAccount } from '../models';
import { IUserPlatformDetail } from '../models/gmail-account';
import { GoogleService, MessageBatch, MessageContent } from '../services';

export interface IGmailPlatform {
  displayName: string;
  icon: string;
  platform: string;
}

export interface Item {
  title: string;
  subtitle: string;
  price: string;
  date: Date;
}

export abstract class BaseHandler {
  private s3Client = new S3Client({
    region: process.env.AWS_REGION!,
    credentials: {
      accessKeyId: process.env.AWS_S3_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_S3_SECRET_ACCESS_KEY!,
    },
  });
  gmailAccount?: IGmailAccount | null;
  beginFrom = new Date(2023, 0, 1);

  private async uploadStringToS3(text: string, platform: string, accountId: string, userId: string): Promise<void> {
    const hash = createHash('sha256').update(text).digest('hex');

    // Create a file name from the hash
    const fileName = `${hash}.json`;

    const fileContentJson = {
      userId: userId,
      accountId: accountId,
      platform: platform,
      text: text,
    };
    const fileContentJsonText = JSON.stringify(fileContentJson);
    const buffer = Buffer.from(fileContentJsonText);
    const params = {
      Bucket: process.env.AWS_BUCKET_DATA_RECORD,
      Key: platform + '/' + fileName,
      Body: buffer,
      ContentType: 'application/json',
    };
    try {
      this.s3Client.send(new PutObjectCommand(params)).then((e) => {
        logger.info(`File uploaded successfully`);
      });
    } catch (err) {
      logger.error('Error uploading file:', err);
    }
  }

  public async uploadMultipleStringsToS3(
    texts: string[],
    platform: string,
    accountId: string,
    userId: string
  ): Promise<void> {
    try {
      const uploadPromises = texts.map((text) => this.uploadStringToS3(text, platform, accountId, userId));
      await Promise.all(uploadPromises);
      logger.info('All files uploaded successfully.');
    } catch (err) {
      logger.error('Error uploading multiple files:', err);
    }
  }

  protected async loadGmailAccount(gmailAccountId: string) {
    try {
      this.gmailAccount = await GmailAccount.findOne({ id: gmailAccountId });
      if (this.gmailAccount?.isActive == false) {
        throw new Error(`Gmail account ${this.gmailAccount.userEmail} is not active`);
      }
    } catch(error) {
      throw new Error(`error while loading user gmail account ${error}`);
    }
    logger.info(
      `${this.getPlatformName()} - Gmail account loaded : ${JSON.stringify(
        this.gmailAccount?.userEmail,
      )}`,
    );
  }

  /* Gets the date since the platform was last fetched */
  private _getLastFetch(): Date | undefined {
    return this.gmailAccount?.platforms?.get(this.getPlatformName())?.lastFetch;
  }

  public async executeBatches(gmailAccountId: string) {
    await this.loadGmailAccount(gmailAccountId);
    if (this.gmailAccount && this.gmailAccount?.refreshToken) {
      const googleService = new GoogleService();
      const tokens = await googleService.getAccessTokenForRefreshToken(
        this.gmailAccount.refreshToken,
      );
      const queryParams = this.queryParams;
      let nextPageToken = undefined;
      let recordCount = 0;
      do {
        const batchMessages: MessageBatch = await googleService.getBatchMessages(
          queryParams,
          tokens.accessToken,
          nextPageToken,
        );

        if (batchMessages.batchMessageIds.length > 0) {
          for (const batchMessageIds of batchMessages.batchMessageIds) {
            logger.info(
              `${this.getPlatformName()} - creating batch request of length ${
                batchMessageIds.length
              }`,
            );
            const batchData: MessageContent[] = await googleService.createBatchReqAndParseRes(
              batchMessageIds,
              tokens.accessToken,
            );
            await this.processToDB(batchData);
            recordCount += batchData.length;
          }
          nextPageToken = batchMessages.nextPageToken;
        }
        logger.info(`${this.getPlatformName()} - do while with next page token ${nextPageToken}`);
      } while (nextPageToken != undefined && nextPageToken != null);
      logger.info(`${this.getPlatformName()} - records fetched : ${recordCount}`);
      await this._updateUserAccount({ lastFetch: new Date(), records: recordCount });
    } else {
      throw new Error('The gmail account or the gmail id is not instantiated');
    }
  }

  private async _updateUserAccount(userPlatformDetail: IUserPlatformDetail): Promise<void> {
    try {
      const oldCount: number =
        this.gmailAccount?.platforms.get(this.getPlatformName())?.records ?? 0;
      const updatedDetail: IUserPlatformDetail = {
        lastFetch: userPlatformDetail.lastFetch,
        records: userPlatformDetail.records + oldCount,
      };
      this.gmailAccount?.platforms.set(this.getPlatformName(), updatedDetail);
      await GmailAccount.updateOne(
        {
          id: this.gmailAccount?.id,
        },
        { $set: { [`platforms.${this.getPlatformName()}`]: updatedDetail } },
      );
    } catch (err) {
      logger.info(`Error while updating platform ${JSON.stringify(err)}`);
    }
  }

  /* Returns the date in string format before which a query is made in Gmail. 
      The format is yyyy/mm/dd */
  protected get before(): string {
    const beforeIso = new Date();
    return `${beforeIso.getFullYear()}/${beforeIso.getMonth() + 1}/${beforeIso.getDate()}`;
  }

  /* Get the date in string format after which a query is made in Gmail. 
      The format is yyyy/mm/dd */
  protected get after(): string {
    const lastFetched = this._getLastFetch();
    const afterIso = lastFetched ? lastFetched : this.beginFrom;

    return `${afterIso.getFullYear()}/${afterIso.getMonth() + 1}/${afterIso.getDate()}`;
  }
  /*To get if the platform is geo-sensitive or not*/
  get isPlatformGeoSensitive(): boolean {
    return false;
  }

  /* Gets the name of the platform */
  protected abstract getPlatformName(): string;
  abstract get platformInfo(): IGmailPlatform;
  protected abstract get queryParams(): QueryParams;
  protected abstract processToDB(emails: MessageContent[]): Promise<void>;
  protected abstract scrapeFromMessageBody<T>(email: MessageContent, gmailAccountId: string): T;
  abstract getDetails(userEmailList: string[], offset: number, limit: number): Promise<Item[]>;
}
