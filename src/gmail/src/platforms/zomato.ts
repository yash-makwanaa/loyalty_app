import { logger } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import { randomUUID, UUID } from 'crypto';
import { QueryParams } from '../job-queue/interfaces';
import { IZomatoOrder, IZomatoOrderItem, ZomatoOrder } from '../models';
import { MessageContent } from '../services';
import { BaseHandler, IGmailPlatform, Item } from './base';
import { registerPlatform } from './registry';

interface ZomatoData {
  order: IZomatoOrder;
  ordersTextFormat: string;
}

const PLATFORM_NAME = 'zomato';

@registerPlatform(PLATFORM_NAME)
export class ZomatoHandler extends BaseHandler {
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
      displayName: 'Zomato',
      icon: 'https://logos.casho.co/zomato-icon.svg',
    };
  }

  protected get queryParams(): QueryParams {
    return {
      before: this.before,
      after: this.after,
      from: 'noreply@zomato.com',
      subject: '(Your Zomato order from)',
    };
  }

  protected async processToDB(messages: MessageContent[]) {
    if (!this.gmailAccount) {
      throw new Error('The gmail account is not instantiated');
    }
    const gmailAccountId = this.gmailAccount.id;
    const userId = this.gmailAccount.userId;
    const zomatoOrders: IZomatoOrder[] = [];
    const zomatoOrdersTextFormat: string[] = [];
    if (messages?.length) {
      // Call to scrapMessageBody
      for (const message of messages) {
        const zomatoData: ZomatoData = this.scrapeFromMessageBody(message, gmailAccountId);
        zomatoData.order ? zomatoOrders.push(zomatoData.order) : true;
        zomatoOrdersTextFormat.push(zomatoData.ordersTextFormat);
      }
      try {
        if (process.env.ENABLE_UPLOAD_TO_S3?.toLowerCase() === 'true') {
          this.uploadMultipleStringsToS3(zomatoOrdersTextFormat, 'zomato', gmailAccountId, userId);
        }
        await ZomatoOrder.insertMany(zomatoOrders, { ordered: false });
      } catch (err: any) {
        logger.info(`error while inserting documents for zomato: ${JSON.stringify(err)}`);
      }
    } else {
      logger.info(`no messages found to insert for zomato `);
    }
  }

  protected scrapeFromMessageBody<ZomatoData>(
    message: MessageContent,
    gmailAccountId: string,
  ): ZomatoData {
    let order: IZomatoOrder;
    const $ = cheerio.load(message.bodyDocument);
    $('script').remove();
    $('style').remove();
    $('noscript').remove();
    const ordersTextFormat = $.text().replace(/\s+/g, ' ');
    let orderContainer = $(
      '[style*="border-collapse:collapse;border-spacing:0px;background-color:transparent;width:600px"]',
    );
    if (orderContainer.text()) {
      order = this.scrapeOrdersWithStyle(
        orderContainer.toString(),
        gmailAccountId,
        message.messageId,
        message.messageDate,
      );
    } else {
      orderContainer = $('[id*="bodyTable"]');
      order = this.scrapeOrdersWithId(
        orderContainer.toString(),
        gmailAccountId,
        message.messageId,
        message.messageDate,
      );
    }
    return { order, ordersTextFormat } as ZomatoData;
  }

  protected scrapeOrdersWithStyle(
    html: any,
    gmailAccountId: string,
    messageId: string,
    messageDate: Date,
  ) {
    const orderId: UUID = randomUUID();
    const $ = cheerio.load(html);
    const numbersOnly = /[^0-9.]+/g;
    const restrauntTable = $(
      'tr[style="border-collapse:collapse"]:has(table[style*="border-collapse:collapse;border-spacing:0px;width:535px"])',
    );
    const restrauntName = $(restrauntTable)
      .find(
        'table[style*="border-collapse:collapse;border-spacing:0px;background-color:#ffffff"] tr',
      )
      .eq(1)
      .text()
      .trim();
    const address = $(restrauntTable)
      .find(
        'table[style*="border-collapse:collapse;border-spacing:0px;background-color:#ffffff"] tr',
      )
      .eq(2)
      .text()
      .trim();
    const total = $('tr:contains("Total")').eq(0).text().replace(numbersOnly, '').trim() ?? 0;
    let discount =
      $('tr:contains("Coupon")').eq(0).text().split('₹')[1] ??
      $('tr:contains("Promo")').eq(0).text().split('₹')[1];
    if (discount) discount = discount.replace(numbersOnly, '').trim();
    const deliveryCharge =
      $('tr:contains("Delivery")').eq(0).text().replace(numbersOnly, '').trim() ?? 0;
    const taxes = $('tr:contains("Taxes")').eq(0).text().replace(numbersOnly, '').trim() ?? 0;
    const packingCharges =
      $('tr>td:contains("Packaging Charges")').text().replace(numbersOnly, '').trim() ?? 0;
    let items: IZomatoOrderItem[] = [];
    items = this.getOrderItemsWithStyle(html);
    const order: IZomatoOrder = {
      id: orderId,
      gmailAccountId: gmailAccountId,
      gmailMessageId: messageId,
      restaurantName: restrauntName,
      orderDate: messageDate,
      orderAddress: address,
      totalPrice: +total,
      taxOnOrder: +taxes,
      deliveryFee: +deliveryCharge,
      discount: discount ? +discount : 0,
      packingFee: +packingCharges,
      items: items,
    };
    return order;
  }
  protected scrapeOrdersWithId(
    html: any,
    gmailAccountId: string,
    messageId: string,
    messageDate: Date,
  ) {
    const orderId: UUID = randomUUID();
    const numbersOnly = /[^0-9-.]+/g;
    const $ = cheerio.load(html);
    const restrauntTable = $(
      'table[border="0"][width="100%"][cellspacing="0"][cellpadding="0"][bgcolor="#F8F8F8"]',
    ).eq(3);
    const restrauntName = $(restrauntTable).find('td div').eq(0).text().trim();
    const address = $(restrauntTable).find('td div').eq(1).text().trim();

    const itemsTable = $(
      'table[border="0"][width="92%"][cellspacing="0"][cellpadding="0"][bgcolor="#F8F8F8"]',
    );
    const itemsRows = $(itemsTable)
      .find('table[border="0"][width="100%"][cellspacing="0"][cellpadding="0"]')
      .eq(2);
    let items: IZomatoOrderItem[] = [];
    items = this.getOrderItemsWithId(itemsRows.toString());
    const taxTable = $(itemsTable)
      .find('table[border="0"][width="100%"][cellspacing="0"][cellpadding="0"]')
      .eq(3);
    let taxes = $(taxTable).find('tr:contains("Taxes")').text().replace(numbersOnly, '').trim();
    if (!taxes) {
      taxes = $(taxTable).find('tr:contains("GST")').text().replace(numbersOnly, '').trim() ?? 0;
    }
    const deliveryCharges =
      $(taxTable)
        .find('tr:contains("Delivery Charge")')
        .eq(0)
        .text()
        .replace(numbersOnly, '')
        .trim() ?? 0;
    const packingCharges =
      $(taxTable).find('tr:contains("Packaging Charges")').text().replace(numbersOnly, '').trim() ??
      0;
    const couponTable = $(itemsTable)
      .find('table[border="0"][width="100%"][cellspacing="0"][cellpadding="0"]')
      .eq(4)
      .text()
      .trim();
    let discount = 0;
    if (couponTable) {
      const array = couponTable.split('₹');
      discount = array.length >= 2 ? +array[1].replace(numbersOnly, '') : 0;
    }
    const totalTable = $(itemsTable)
      .find('table[border="0"][width="100%"][cellspacing="0"][cellpadding="0"]')
      .eq(6);
    const paymentMethodArray = $(totalTable).find('td').eq(0).text().trim().split('\n');
    const paymentMethod = paymentMethodArray.length >= 2 ? paymentMethodArray[1].trim() : undefined;
    const totalPrice =
      $(totalTable).find('td').eq(1).text().trim().split('*')[0].replace(numbersOnly, '') ?? 0;

    const order: IZomatoOrder = {
      id: orderId,
      gmailAccountId: gmailAccountId,
      gmailMessageId: messageId,
      restaurantName: restrauntName,
      orderAddress: address,
      orderDate: messageDate,
      deliveryFee: +deliveryCharges,
      packingFee: +packingCharges,
      taxOnOrder: +taxes,
      discount: discount ? +discount : 0,
      totalPrice: +totalPrice,
      paymentMethod: paymentMethod,
      items: items,
    };
    return order;
  }

  protected getOrderItemsWithStyle(html: string): IZomatoOrderItem[] {
    const $ = cheerio.load(html);
    const items: IZomatoOrderItem[] = [];
    const numbersOnly = /[^0-9.]+/g;
    $(
      'table[cellspacing="0"][cellpadding="0"][style*="border-collapse:collapse;border-spacing:0px;width:520px"]:has(table[cellspacing="0"][cellpadding="0"][align="left"][style*="border-collapse:collapse;border-spacing:0px;float:left"])',
    ).each((i, el) => {
      const item = $(el)
        .find(
          'table[cellspacing="0"][cellpadding="0"][align="left"][style*="border-collapse:collapse;border-spacing:0px;float:left"]',
        )
        .text()
        .trim();
      if (item.includes('X')) {
        const itemArray = item.split('X');
        const name = itemArray.length >= 2 ? itemArray[1].trim() : '';
        const quantity = itemArray[0].trim();
        const price =
          $(el)
            .find(
              'table[cellspacing="0"][cellpadding="0"][align="right"][style*="border-collapse:collapse;border-spacing:0px;float:right"]',
            )
            .text()
            .replace(numbersOnly, '')
            .trim() ?? 0;
        items.push({ name, quantity, price: +price });
      }
    });
    return items;
  }

  protected getOrderItemsWithId(html: string): IZomatoOrderItem[] {
    const $ = cheerio.load(html);
    const items: IZomatoOrderItem[] = [];
    const numbersOnly = /[^0-9-.]+/g;
    $('tr').each((i, el) => {
      const item = $(el).find('td').eq(0).text().trim();
      const name = item.split('\n')[0].trim();
      const priceQuantity = item.split('\n').length >= 2 ? item.split('\n')[1].trim() : '';
      const quantity = priceQuantity.split('x')[0].replace(numbersOnly, '');
      const price =
        priceQuantity.split('x').length >= 2
          ? priceQuantity.split('x')[1].replace(numbersOnly, '')
          : 0;
      if (name && quantity) {
        items.push({
          name: name,
          price: +price,
          quantity: quantity,
        });
      }
    });
    return items;
  }

  async getDetails(accountIdList: string[], offset = 0, limit = 20): Promise<Item[]> {
    const matchQuery = {
      gmailAccountId: { $in: accountIdList },
    };

    return await ZomatoOrder.aggregate()
      .match(matchQuery)
      .skip(offset)
      .limit(limit)
      .project({
        title: '$restaurantName',
        subtitle: {
          $concat: [
            {
              $toString: {
                $cond: {
                  if: { $eq: [{ $size: '$items' }, 1] },
                  then: '1 Item',
                  else: { $concat: [{ $toString: { $size: '$items' } }, ' Items'] },
                },
              },
            },
          ],
        },
        weight: '$totalPrice',
        date: '$orderDate',
      });
  }
}
