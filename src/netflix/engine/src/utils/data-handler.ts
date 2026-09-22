import { logger, singleton } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import { INetflixAccount, NetflixAccount, NetflixAccountProfile } from '../models';
import * as zlib from 'zlib';
export interface UserDocument {
  htmlDocument: string;
  userId: string;
  account?: string;
}

export interface Identity {
  userEmail: string;
  userPhoneNumber: string;
}
export interface ProfileData {
  id: string;
  name: string;
}

@singleton
export class NetflixDataHandler {
  public async processIdentity(userDocument: UserDocument) {
    const userData = await this.scrapeAccountDetails(userDocument.htmlDocument);
    if (!userData.userEmail) {
      throw new Error('Could not fecth email for user');
    }
    const filter = { email: userData.userEmail };
    const existingAccount: INetflixAccount | null = await NetflixAccount.findOne(filter);

    logger.info(`Existing User : ${JSON.stringify(existingAccount)}`);

    if (existingAccount != null && existingAccount.userId != userDocument.userId) {
      const err = new Error('Email is linked to another account.');
      (err as any).errorCode = 409;
      throw err;
    }
    const update = {
      ...filter,
      phoneNumber: userData.userPhoneNumber,
      userId: userDocument.userId,
    };
    const options = {
      upsert: true,
      new: true,
      projection: {
        _id: 0,
        id: 1,
        userId: 1,
        email: 1,
        isActive: 1,
        lastSessionSync: 1,
        pendingJobCount: 1,
      },
    };
    try {
      const userAccount = await NetflixAccount.findOneAndUpdate(filter, update, options);
      return userAccount;
    } catch (error) {
      logger.error(JSON.stringify(error));
      throw new Error('Error occured while creating netflix account');
    }
  }

  protected async scrapeAccountDetails(identityDocument: string): Promise<Identity> {
    const decodedHtml = Buffer.from(identityDocument, 'base64');
    const decompressedHtml = zlib.gunzipSync(decodedHtml).toString();
    const $ = cheerio.load(decompressedHtml);

    const emailSpan = $(
      'span[data-uia="account-security-page+account-details-card+email-button+PressableListItem+Base"]',
    );
    const emailDiv = emailSpan.find('div.default-ltr-cache-10ehyf0.eq3yhxm1');
    const userEmail = emailDiv
      .contents()
      .filter(function () {
        return this.nodeType === 3;
      })
      .text()
      .trim();

    const phoneSpan = $(
      'span[data-uia="account-security-page+account-details-card+phone+PressableListItem+Base"]',
    );
    const phoneDiv = phoneSpan.find('div.default-ltr-cache-10ehyf0.eq3yhxm1');
    const userPhoneNumber = phoneDiv
      .contents()
      .filter(function () {
        return this.nodeType === 3;
      })
      .text()
      .trim();

    return { userEmail, userPhoneNumber } as Identity;
  }
  public async processProfiles(userDocument: UserDocument) {
    const profiles = await this.scrapeProfileIds(userDocument.htmlDocument);
    if (!(profiles.length > 0)) {
      throw new Error('Could not fecth user profiles');
    }
    const bulkOps = profiles.map((profile) => ({
      updateOne: {
        filter: { accountId: userDocument.account, netflixProfileId: profile.id },
        update: {
          $setOnInsert: {
            userId: userDocument.userId,
          },
          $set: {
            name: profile.name,
          },
        },
        upsert: true,
      },
    }));
    try {
      await NetflixAccountProfile.bulkWrite(bulkOps, { ordered: false });
    } catch (error) {
      logger.error(JSON.stringify(error));
      throw new Error('Error while adding netflix profiles');
    }
    try {
      const filter = { userId: userDocument.userId, accountId: userDocument.account };
      const options = { netflixProfileId: 1, id: 1, _id: 0 };
      const userProfiles = await NetflixAccountProfile.find(filter, options);
      return userProfiles;
    } catch (error) {
      logger.error(JSON.stringify(error));
      throw new Error('Error occured while creating netflix account');
    }
  }
  protected async scrapeProfileIds(document: string): Promise<ProfileData[]> {
    const decodedHtml = Buffer.from(document, 'base64');
    const decompressedHtml = zlib.gunzipSync(decodedHtml).toString();
    const $ = cheerio.load(decompressedHtml);

    let profiles: ProfileData[] = [];
    $('a[class="profile-link"]')
      .toArray()
      .forEach((element) => {
        const name = $(element).find('.profile-name').text().trim();
        const href = $(element).attr('href');
        const url = new URL(`https://example.com${href}`);
        const id = url.searchParams.get('tkn');
        if (id && name) {
          profiles.push({ id, name });
        }
      });

    return profiles;
  }
}
