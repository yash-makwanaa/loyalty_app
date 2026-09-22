import { logger } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import { randomUUID, UUID } from 'crypto';
import { QueryParams } from '../job-queue/interfaces';
import {
  AppleStoreOrder,
  AppleStoreOrderItem,
  IAppleStoreOrder,
  IAppleStoreOrderItem,
} from '../models';
import { MessageContent } from '../services';
import { BaseHandler, IGmailPlatform, Item } from './base';
import { registerPlatform } from './registry';

interface AppleStoreData {
  orderItems: IAppleStoreOrderItem[];
  order: IAppleStoreOrder;
  ordersTextFormat: string;
}

const PLATFORM_NAME = 'applestore';

@registerPlatform(PLATFORM_NAME)
export class AppleStoreHandler extends BaseHandler {
  beginFrom = new Date(2021, 0, 1);

  protected getPlatformName() {
    return PLATFORM_NAME;
  }

  get platformInfo(): IGmailPlatform {
    return {
      platform: PLATFORM_NAME,
      displayName: 'AppleStore purchase history',
      icon: 'https://logos.casho.co/appstore-icon.svg',
    };
  }

  protected get queryParams(): QueryParams {
    return {
      before: this.before,
      after: this.after,
      from: 'no_reply@email.apple.com',
      subject: '(your invoice from apple) -{Add Funds}',
    };
  }

  protected async processToDB(messages: MessageContent[]) {
    if (!this.gmailAccount) {
      throw new Error('The gmail account is not instantiated');
    }

    const gmailAccountId = this.gmailAccount.id;
    const userId = this.gmailAccount.userId;
    const appleStoreOrders: IAppleStoreOrder[] = [];
    const appleStoreOrdersTextFormat: string[] = [];
    const appleStoreOrderItems: IAppleStoreOrderItem[] = [];
    if (messages?.length) {
      // Call to scrapMessageBody
      for (const message of messages) {
        const appleStoreData: AppleStoreData = this.scrapeFromMessageBody(message, gmailAccountId);
        appleStoreOrders.push(appleStoreData.order);
        appleStoreOrdersTextFormat.push(appleStoreData.ordersTextFormat);
        appleStoreOrderItems.push(...appleStoreData.orderItems);
      }
      try {
        if (process.env.ENABLE_UPLOAD_TO_S3?.toLowerCase() === 'true') {
          this.uploadMultipleStringsToS3(
            appleStoreOrdersTextFormat,
            'applestore',
            gmailAccountId,
            userId,
          );
        }
        await AppleStoreOrder.insertMany(appleStoreOrders, { ordered: false });
        await AppleStoreOrderItem.insertMany(appleStoreOrderItems, { ordered: false });
      } catch (err: any) {
        logger.info(`error while inserting documents for AppleStore: ${JSON.stringify(err)}`);
      }
    } else {
      logger.info(`no messages found to insert for AppleStore `);
    }
  }

  protected scrapeFromMessageBody<AppleStoreData>(
    message: MessageContent,
    gmailAccountId: string,
  ): AppleStoreData {
    const orderItems: IAppleStoreOrderItem[] = [];
    const orderId: UUID = randomUUID();
    const numbersOnly = /[^0-9.]+/g;
    const $ = cheerio.load(message.bodyDocument);
    $('script').remove();
    $('style').remove();
    $('noscript').remove();
    const ordersTextFormat = $.text().replace(/\s+/g, ' ');

    const orderInfoTable = $('table:contains("APPLE")').eq(-1);
    const orderDate = new Date(
      $(orderInfoTable).find('td:contains("INVOICE")').text().split('DATE')[1].trim(),
    );
    const billedTo = $(orderInfoTable)
      .find('td:contains("BILLED")')
      .text()
      .replace(/\s+/g, '\n')
      .split('\n');
    const paymentMethod = billedTo[3];
    const addressL1 = billedTo[6];
    const pincode = +billedTo[8].replace(numbersOnly, '');

    const itemTable = $('table[width="660"][border="0"][cellpadding="0"][cellspacing="0"]').eq(-2);
    $(itemTable)
      .find('tr')
      .each((i, element) => {
        if ($(element).find('td').length > 2) {
          const itemPrice = +$(element)
            .find('td:contains("₹")')
            .eq(-1)
            .text()
            .replace(numbersOnly, '');
          const order = $(element).find('td:has(span[style*="font-weight:600"])');
          const itemName = $(order).find('span').eq(0).text().replace(/\s+/g, ' ');
          const itemDescription = $(order).find('span').eq(1).text().replace(/\s+/g, ' ');
          if (itemName && itemPrice && itemDescription) {
            const orderItemId: UUID = randomUUID();
            orderItems.push({
              id: orderItemId,
              gmailAccountId: gmailAccountId,
              gmailMessageId: message.messageId,
              appleStoreOrderId: orderId,
              orderDate: orderDate,
              name: itemName,
              description: itemDescription,
              price: itemPrice,
            });
          }
        }
      });

    const bifurcationTable = $('table:contains("TOTAL")').eq(-1);
    const taxOnOrder = +$(bifurcationTable)
      .find('tr:contains("IGST")')
      .eq(-1)
      .text()
      .split('₹')[1]
      .replace(numbersOnly, '');
    const totalPrice = +$(bifurcationTable)
      .find('tr:contains("TOTAL")')
      .text()
      .split('₹')[1]
      .replace(numbersOnly, '');
    let storeCredit = 0;
    if (paymentMethod.includes('Store Credit')) {
      storeCredit = +$(bifurcationTable)
        .find('tr:contains("Store Credit")')
        .eq(-1)
        .text()
        .replace(numbersOnly, '');
      storeCredit = storeCredit > 0 ? storeCredit : totalPrice;
    }
    let order: IAppleStoreOrder | null = null;
    if (orderItems.length > 0) {
      order = {
        id: orderId,
        gmailAccountId: gmailAccountId,
        gmailMessageId: message.messageId,
        orderDate: orderDate,
        taxOnOrder: taxOnOrder,
        totalPrice: totalPrice,
        paymentMethod: paymentMethod,
        storeCredit: storeCredit,
        orderAddress: {
          addressL1: addressL1,
          pincode: pincode,
        },
      };
    }
    return { ordersTextFormat, order, orderItems } as AppleStoreData;
  }

  async getDetails(accountIdList: string[], offset = 0, limit = 20): Promise<Item[]> {
    const matchQuery = {
      gmailAccountId: { $in: accountIdList },
    };
    return await AppleStoreOrderItem.aggregate()
      .match(matchQuery)
      .skip(offset)
      .limit(limit)
      .project({
        title: '$name',
        subtitle: '$description',
        weight: '$price',
        date: '$orderDate',
      });
  }
}
