import { logger } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import { randomUUID, UUID } from 'crypto';
import { QueryParams } from '../job-queue/interfaces';
import { IPlayStoreOrder, PlayStoreOrder } from '../models';
import { MessageContent } from '../services';
import { BaseHandler, IGmailPlatform, Item } from './base';
import { registerPlatform } from './registry';

interface PlayStoreData {
  order: IPlayStoreOrder;
  ordersTextFormat: string;
}

const PLATFORM_NAME = 'playstore';

@registerPlatform(PLATFORM_NAME)
export class PlayStoreHandler extends BaseHandler {
  beginFrom = new Date(2020, 0, 1);

  protected getPlatformName() {
    return PLATFORM_NAME;
  }

  get platformInfo(): IGmailPlatform {
    return {
      platform: PLATFORM_NAME,
      displayName: 'GooglePlay purchase history',
      icon: 'https://logos.casho.co/playstore-icon.svg',
    };
  }

  protected get queryParams(): QueryParams {
    return {
      before: this.before,
      after: this.after,
      from: 'googleplay-noreply@google.com',
      subject: '(Order receipt) -trial',
    };
  }

  protected async processToDB(messages: MessageContent[]) {
    if (!this.gmailAccount) {
      throw new Error('The gmail account is not instantiated');
    }

    const gmailAccountId = this.gmailAccount.id;
    const userId = this.gmailAccount.userId

    const playStoreOrders: IPlayStoreOrder[] = [];
    const playStoreOrdersTextFormat: string[] = [];
    if (messages?.length) {
      // Call to scrapMessageBody
      for (const message of messages) {
        const playStoreData: PlayStoreData = this.scrapeFromMessageBody(message, gmailAccountId);
        playStoreOrders.push(playStoreData.order);
        playStoreOrdersTextFormat.push(playStoreData.ordersTextFormat);
      }
      try {
        if (process.env.ENABLE_UPLOAD_TO_S3?.toLowerCase() === 'true') {
          this.uploadMultipleStringsToS3(playStoreOrdersTextFormat, 'playstore', gmailAccountId, userId);
        }
        await PlayStoreOrder.insertMany(playStoreOrders, { ordered: false });
      } catch (err: any) {
        logger.info(`error while inserting documents for playStore: ${JSON.stringify(err)}`);
      }
    } else {
      logger.info(`no messages found to insert for playStore`);
    }
  }

  protected scrapeFromMessageBody<PlayStoreData>(
    message: MessageContent,
    gmailAccountId: string,
  ): PlayStoreData {
    const orderId: UUID = randomUUID();
    const numbersOnly = /[^0-9.]+/g;
    const trim = /\s+/g;
    const $ = cheerio.load(message.bodyDocument);
    $('script').remove();
    $('style').remove();
    $('noscript').remove();
    const ordersTextFormat = $.text().replace(/\s+/g, ' ');

    const orderDate = new Date(
      $('div:contains("Order date")')
        .eq(-1)
        .text()
        .split('Order date:')[1]
        .split('Your account:')[0]
        .trim(),
    );

    let legalEntity = $('div:contains("made a purchase")').eq(-1).text().split(' from')[1];
    if (!legalEntity) {
      legalEntity = $('div:contains("your subscription")').eq(-1).text().split(' from')[1];
    }
    legalEntity = legalEntity.split(' on')[0].trim();

    const orderTable = $('table').eq(1).text().split('₹');
    const orderItemName = orderTable[0].replace(trim, ' ').trim();
    const orderPrice = orderTable[1].replace(numbersOnly, '').trim();

    const tablePrice = $('table').eq(2);
    const taxOnOrder = $(tablePrice).find('tr').eq(1).text().replace(numbersOnly, '').trim();

    const tablePayment = $('table').eq(3);
    const paymentMethod = $(tablePayment).find('tr').eq(1).text().trim();
    const order: IPlayStoreOrder = {
      id: orderId,
      gmailAccountId: gmailAccountId,
      gmailMessageId: message.messageId,
      legalEntity: legalEntity,
      orderItemName: orderItemName,
      orderPrice: +orderPrice,
      taxOnOrder: +taxOnOrder,
      paymentMethod: paymentMethod,
      orderDate: orderDate,
    };
    return { ordersTextFormat, order } as PlayStoreData;
  }

  async getDetails(accountIdList: string[], offset = 0, limit = 20): Promise<Item[]> {
    const matchQuery = {
      gmailAccountId: { $in: accountIdList },
    };

    return await PlayStoreOrder.aggregate().match(matchQuery).skip(offset).limit(limit).project({
      title: '$orderItemName',
      subtitle: '$paymentMethod',
      weight: '$orderPrice',
      date: '$orderDate',
    });
  }
}
