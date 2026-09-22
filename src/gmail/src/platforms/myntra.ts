import { logger } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import { randomUUID, UUID } from 'crypto';
import { QueryParams } from '../job-queue/interfaces';
import { IMyntraOrder, IMyntraOrderItem, MyntraOrder, MyntraOrderItem } from '../models';
import { MessageContent } from '../services';
import { BaseHandler, IGmailPlatform, Item } from './base';
import { registerPlatform } from './registry';

interface MyntraData {
  orderItems: IMyntraOrderItem[];
  order: IMyntraOrder;
  ordersTextFormat: string;
}

const PLATFORM_NAME = 'myntra';

@registerPlatform(PLATFORM_NAME)
export class MyntraHandler extends BaseHandler {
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
      displayName: 'Myntra',
      icon: 'https://logos.casho.co/myntra-icon.svg',
    };
  }

  protected get queryParams(): QueryParams {
    return {
      before: this.before,
      after: this.after,
      from: 'updates@myntra.com',
      subject: '(Confirmation -exchange)',
    };
  }

  protected async processToDB(messages: MessageContent[]) {
    if (!this.gmailAccount) {
      throw new Error('The gmail account is not instantiated');
    }

    const gmailAccountId = this.gmailAccount.id;
    const userId = this.gmailAccount.userId

    const myntraOrders: IMyntraOrder[] = [];
    const myntraOrdersTextFormat: string[] = [];
    const myntraOrderItems: IMyntraOrderItem[] = [];
    if (messages?.length) {
      // Call to scrapMessageBody
      for (const message of messages) {
        const myntraData: MyntraData = this.scrapeFromMessageBody(message, gmailAccountId);
        myntraOrders.push(myntraData.order);
        myntraOrdersTextFormat.push(myntraData.ordersTextFormat);
        myntraOrderItems.push(...myntraData.orderItems);
      }
      try {
        if (process.env.ENABLE_UPLOAD_TO_S3?.toLowerCase() === 'true') {
          this.uploadMultipleStringsToS3(myntraOrdersTextFormat, 'myntra', gmailAccountId, userId);
        }
        await MyntraOrder.insertMany(myntraOrders, { ordered: false });
        await MyntraOrderItem.insertMany(myntraOrderItems, { ordered: false });
      } catch (err: any) {
        logger.info(`error while inserting documents for myntra: ${JSON.stringify(err)}`);
      }
    } else {
      logger.info(`no messages found to insert for myntra `);
    }
  }

  protected scrapeFromMessageBody<MyntraData>(
    message: MessageContent,
    gmailAccountId: string,
  ): MyntraData {
    const orderItems: IMyntraOrderItem[] = [];
    const orderId: UUID = randomUUID();
    const numbersOnly = /[^0-9-.]+/;
    const $ = cheerio.load(message.bodyDocument);
    $('script').remove();
    $('style').remove();
    $('noscript').remove();
    const ordersTextFormat = $.text().replace(/\s+/g, ' ');

    const address = $('[id*="AddressId"]').text().trim();
    const locality = $('[id*="LocalityId"]').text().trim();
    const city = $('[id*="CityId"]').text().trim();
    const state = $('[id*="StateId"]').text().trim();
    const zipcode = $('[id*="ipcodeId"]').text().trim().replace(numbersOnly, '');

    const discount = $('[id*="TotalDiscountAmountId"]').text().trim().replace(numbersOnly, '');
    const platformFee = $('[id*="PlatformChargeAmount-shipping"]')
      .text()
      .trim()
      .replace(numbersOnly, '');
    const myntraCredit = $('[id*="PaymentInstrumentAmount-MYNTCREDIT"]')
      .text()
      .trim()
      .replace(numbersOnly, '');
    const fetchedTotal = $('[id*="TotalAmountValueId"]')
      .eq(0)
      .text()
      .trim()
      .replace(numbersOnly, '');
    const netTotal = $('[id*="TotalAmountValueId"]').eq(1).text().trim();
    let totalPrice;
    if (!netTotal) {
      totalPrice = +fetchedTotal - +myntraCredit;
    } else {
      totalPrice = fetchedTotal;
    }
    const [, expectedDate, expectedMonth] = $('span[id*="CustomerPromiseTimeId"]')
      .text()
      .trim()
      .split('\n');
    const [, ConfirmationDate] = $('[id*="PacketCreationTimeId"]').text().trim().split(',');
    const year = message.messageDate.getFullYear();
    const orderConfirmationDate = new Date(ConfirmationDate + year);
    const expectedOrderDate = new Date(parseInt(expectedDate) + expectedMonth + year);

    $('li[class*="productListContainer"]').each((index, element) => {
      const brandName = $(element).find("[class*='brandName']").text().trim();
      const productName = $(element).find("[id*='ItemProductName']").text().trim();
      let size = $(element).find("[id*='ItemSize']").text().trim();
      if (size == '' || size == null || size == undefined) {
        size = $(element).find("[id*='ItemNewSize']").text().trim();
      }
      const orderItemId: UUID = randomUUID();
      const quantity = $(element)
        .find("[id*='ItemQuantity']")
        .text()
        .trim()
        .replace(numbersOnly, '')
        .trim();
      const sellerName = $(element)
        .find("[class*='soldBy']")
        .text()
        .trim()
        .replace('Sold by:', '')
        .trim();
      const prize = $(element)
        .find("[id*='ItemTotal']")
        .text()
        .trim()
        .replace(numbersOnly, '')
        .trim();

      orderItems.push({
        id: orderItemId,
        gmailMessageId: message.messageId,
        gmailAccountId: gmailAccountId,
        myntraOrderId: orderId,
        brand: brandName,
        name: productName,
        size: size,
        quantity: +quantity,
        seller: sellerName,
        price: +prize,
        orderConfirmationDate: orderConfirmationDate,
      });
    });
    const order: IMyntraOrder = {
      gmailAccountId: gmailAccountId,
      id: orderId,
      gmailMessageId: message.messageId,
      orderAddress: {
        addressL1: address,
        locality: locality,
        city: city,
        state: state,
        zipcode: +zipcode,
      },
      expectedOrderDate: expectedOrderDate,
      orderConfirmationDate: orderConfirmationDate,
      discount: +discount,
      platformFee: +platformFee,
      totalPrice: +totalPrice,
    };
    return { ordersTextFormat, order, orderItems } as MyntraData;
  }

  async getDetails(accountIdList: string[], offset = 0, limit = 20): Promise<Item[]> {
    const matchQuery = {
      gmailAccountId: { $in: accountIdList },
    };

    return await MyntraOrderItem.aggregate().match(matchQuery).skip(offset).limit(limit).project({
      title: '$name',
      // subtitle: { $dateToString: { format: '%H:%M', date: '$deliveredAt' } },
      subtitle: '$brand',
      weight: '$price',
      date: '$orderConfirmationDate',
    });
  }
}
