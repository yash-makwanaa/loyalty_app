import { logger, singleton } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import * as zlib from 'zlib';
import { ITakeoutAccount, TakeoutAccount } from '../models';

export interface IdentityDocument {
  htmlDocument: string;
  userId: string;
}

export interface Identity {
  userEmail: string;
}

@singleton
export class TakeoutDataHandler {
  public async processIdentity(userDocument: IdentityDocument) {
    const userData: Identity = await this.scrapeEmail(userDocument.htmlDocument);
    const filter = { userEmail: userData.userEmail };
    const existingAccount: ITakeoutAccount | null = await TakeoutAccount.findOne(filter);

    logger.info(`Existing User : ${JSON.stringify(existingAccount)}`);

    if (existingAccount != null && existingAccount.userId != userDocument.userId) {
      const err = new Error('Email is linked to another account.');
      (err as any).errorCode = 409;
      throw err;
    }
    const update = {
      ...filter,
      userId: userDocument.userId,
    };
    const options = {
      upsert: true,
      new: true,
      projection: {
        _id: 0,
        id: 1,
        userId: 1,
        userEmail: 1,
        isActive: 1,
        downloadHistory: 1,
      },
    };
    try {
      const userAccount = await TakeoutAccount.findOneAndUpdate(filter, update, options);
      return userAccount;
    } catch (error) {
      throw new Error('Error occured while creating Flipkart account');
    }
  }

  protected async scrapeEmail(identityDocument: string) {
    const decodedHtml = Buffer.from(identityDocument, 'base64');
    const decompressedHtml = zlib.gunzipSync(decodedHtml).toString();
    const $ = cheerio.load(decompressedHtml);
    const userEmail = $('div.mMsbvc').first().text().trim();
    return { userEmail } as Identity;
  }
}
