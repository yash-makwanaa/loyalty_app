import { logger } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import { randomUUID, UUID } from 'crypto';
import { QueryParams } from '../job-queue/interfaces';
import { ISwiggyOrder, ISwiggyOrderItem, SwiggyOrder, SwiggyOrderItem } from '../models';
import { MessageContent } from '../services';
import { BaseHandler, IGmailPlatform, Item } from './base';
import { registerPlatform } from './registry';

interface SwiggyData {
  orderItems: ISwiggyOrderItem[];
  order: ISwiggyOrder;
  ordersTextFormat: string;
}

const PLATFORM_NAME = 'swiggy';

@registerPlatform(PLATFORM_NAME)
export class SwiggyHandler extends BaseHandler {
  beginFrom = new Date(2021, 0, 1);

  protected getPlatformName() {
    return PLATFORM_NAME;
  }

  get isPlatformGeoSensitive(): boolean {
    return true;
  }

  get platformInfo(): IGmailPlatform {
    return {
      platform: PLATFORM_NAME,
      displayName: 'Swiggy',
      icon: 'https://logos.casho.co/swiggy-icon.svg',
    };
  }

  protected get queryParams(): QueryParams {
    return {
      before: this.before,
      after: this.after,
      from: 'noreply@swiggy.in',
      subject: 'delivered',
    };
  }

  protected async processToDB(messages: MessageContent[]) {
    if (!this.gmailAccount) {
      throw new Error('The gmail account is not instantiated');
    }

    const gmailAccountId = this.gmailAccount.id;
    const userId = this.gmailAccount.userId

    const swiggyOrders: ISwiggyOrder[] = [];
    const swiggyOrdersTextFormat: string[] = [];
    const swiggyOrderItems: ISwiggyOrderItem[] = [];
    if (messages?.length) {
      // Call to scrapMessageBody
      for (const message of messages) {
        const swiggyData: SwiggyData = this.scrapeFromMessageBody(message, gmailAccountId);
        swiggyOrders.push(swiggyData.order);
        swiggyOrdersTextFormat.push(swiggyData.ordersTextFormat);
        swiggyOrderItems.push(...swiggyData.orderItems);
      }
      try {
        if (process.env.ENABLE_UPLOAD_TO_S3?.toLowerCase() === 'true') {
          this.uploadMultipleStringsToS3(swiggyOrdersTextFormat, 'swiggy', gmailAccountId, userId);
        }
        await SwiggyOrder.insertMany(swiggyOrders, { ordered: false });
        await SwiggyOrderItem.insertMany(swiggyOrderItems, { ordered: false });
      } catch (err: any) {
        logger.info(`error while inserting documents for swiggy: ${JSON.stringify(err)}`);
      }
    } else {
      logger.info(`no messages found to insert for swiggy `);
    }
  }

  protected scrapeFromMessageBody<SwiggyData>(
    message: MessageContent,
    gmailAccountId: string,
  ): SwiggyData {
    const orderItems: ISwiggyOrderItem[] = [];
    const orderId: UUID = randomUUID();
    const $ = cheerio.load(message.bodyDocument);
    $('script').remove();
    $('style').remove();
    $('noscript').remove();
    const ordersTextFormat = $.text().replace(/\s+/g, ' ');

    const orderIdContainer = $('div.order-id');
    const restaurantName = orderIdContainer.find('h5').eq(1).text().trim();
    const deliveredToRaw = orderIdContainer
      .find('td:has(p:contains("Delivery To:"))')
      .text()
      .trim();
    const deliveredTo = deliveredToRaw.replace(/^Delivery To:\n/, '').replace(/\n|\s+/g, ' ');
    const deliveredAt = orderIdContainer.find('p:contains("Order delivered at") strong').text();
    const placedAt = orderIdContainer.find('p:contains("Order placed at") strong').text();
    const orderedFromRaw = orderIdContainer
      .find('td:has(p:contains("Ordered from"))')
      .text()
      .trim();
    const orderedFrom = orderedFromRaw.replace(/^Ordered from:\n/, '').replace(/\n|\s+/g, ' ');
    const orderTotal = $('div.order-content tr.grand-total td').text().trim();

    const orderContent = $('div.order-content tbody');
    const taxes = orderContent.find("tr:has(td:contains('Taxes')) td").eq(-1).text().trim();
    const platformFee = orderContent
      .find("tr:has(td:contains('Platform fee')) td")
      .eq(-1)
      .text()
      .trim();
    const deliveryFee = orderContent
      .find("tr:has(td:contains('Delivery Fee')) td")
      .eq(-1)
      .text()
      .trim();
    const discount = orderContent
      .find("tr:has(td:contains('Discount Applied')) td")
      .eq(-1)
      .text()
      .trim();

    const numbersOnly = /[^0-9-.]+/;

    orderContent.find('tr').each((index, element) => {
      const itemName = $(element).find('td').eq(0).text().trim();
      const quantity = $(element).find('td').eq(1).text().trim();
      const price = $(element).find('td').eq(2).text().trim();
      if (itemName && quantity && price) {
        const orderItemId: UUID = randomUUID();

        orderItems.push({
          id: orderItemId,
          gmailMessageId: message.messageId,
          gmailAccountId: gmailAccountId,
          swiggyOrderId: orderId,
          name: itemName,
          quantity: +quantity.replace(numbersOnly, ''),
          price: +price.replace(numbersOnly, ''),
        });
      }
    });

    const order: ISwiggyOrder = {
      id: orderId,
      gmailAccountId: gmailAccountId,
      gmailMessageId: message.messageId,
      restaurantName: restaurantName,
      placedAt: new Date(placedAt),
      deliveredAt: new Date(deliveredAt),
      orderedFrom: orderedFrom,
      deliveredTo: deliveredTo,
      platformFee: +platformFee.replace(numbersOnly, ''),
      deliveryFee: +deliveryFee.replace(numbersOnly, ''),
      totalPrice: +orderTotal.replace(numbersOnly, ''),
      taxOnOrder: +taxes.replace(numbersOnly, ''),
      discount: +discount.replace(numbersOnly, ''),
    };
    return { ordersTextFormat, order, orderItems } as SwiggyData;
  }

  async getDetails(accountIdList: string[], offset = 0, limit = 20): Promise<Item[]> {
    const matchQuery = {
      gmailAccountId: { $in: accountIdList },
    };

    return await SwiggyOrder.aggregate()
      .match(matchQuery)
      .skip(offset)
      .limit(limit)
      .project({
        title: '$restaurantName',
        subtitle: { $dateToString: { format: '%H:%M', date: '$deliveredAt' } },
        weight: '$totalPrice',
        date: '$deliveredAt',
      });
  }
}
