import { PutObjectCommand } from '@aws-sdk/client-s3';
import { logger, singleton } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import { UUID, createHash, randomUUID } from 'crypto';
import * as zlib from 'zlib';
import {
  AmazonAccount,
  AmazonFreshOrder,
  AmazonOrder,
  IAmazonAccount,
  IAmazonFreshOrder,
  IAmazonOrder,
  IAmazonOrderItem,
} from '../models';
import { S3ClientSingleton } from './s3-client';
import CONSTANTS from './constants';
import { Embeddings } from './pinecone-client';

export interface UserDocument {
  htmlDocument: string;
  userId: string;
  account?: string;
}

export interface AmazonData {
  ordersTextFormat: string[];
  orders: IAmazonOrder[];
  freshOrders: IAmazonFreshOrder[];
}

export interface Identity {
  userEmail: string;
  userPhoneNumber: string;
}

@singleton
export class AmazonDataHandler {
  public async processData(userDocument: UserDocument) {
    const amazonData: AmazonData = await this.scrapeDocument(userDocument);
    try {
      if (process.env.ENABLE_UPLOAD_TO_S3?.toLowerCase() === 'true') {
        this.uploadMultipleStringsToS3(
          amazonData.ordersTextFormat,
          userDocument.userId,
          userDocument.account!,
        );
      }
      const orderDatePattern = /(\d{1,2} \w+ \d{4})/;
      const orderIdPattern = /(\d{3}-\d{7}-\d{7})/;
      const embeddings = new Embeddings();
      if (amazonData.ordersTextFormat.length > 0) {
        const ordersTextEmbeddings = await embeddings.createEmbeddings(amazonData.ordersTextFormat);
        const orderDocs: any = [];
        amazonData.ordersTextFormat.forEach((text, index) => {
          const orderDateMatch = text.match(orderDatePattern);
          const orderIdMatch = text.match(orderIdPattern);
          if (orderDateMatch && orderIdMatch) {
            const orderDate = new Date(orderDateMatch[1]);
            orderDocs.push({
              id: orderIdMatch[1],
              values: ordersTextEmbeddings[index],
              metadata: {
                date: +`${orderDate.getFullYear()}${(orderDate.getMonth() + 1)
                  .toString()
                  .padStart(2, '0')}${orderDate.getDate().toString().padStart(2, '0')}`,
                user_id: userDocument.userId,
                platform: CONSTANTS.PLATFORM_NAME,
                text: text,
              },
            });
          }
        });
        await embeddings.bulkInsertToVectorDB(orderDocs);
        logger.info('Finish inserted to vectorDB');
      }
      const [orders, freshOrders] = await Promise.all([
        AmazonOrder.insertMany(amazonData.orders, { ordered: false }),
        AmazonFreshOrder.insertMany(amazonData.freshOrders, { ordered: false }),
      ]);
      return { insertedDocs: orders.length + freshOrders.length };
    } catch (err: any) {
      logger.error(`Error while adding data to the Database: ${err.message}`, err);
      return { insertedDocs: err.insertedDocs.length };
    }
  }
  private async uploadStringToS3(text: string, userId: string, accountId: string): Promise<void> {
    const hash = createHash('sha256').update(text).digest('hex');

    // Create a file name from the hash
    const fileName = `${hash}.json`;
    const fileContentJson = {
      userId: userId,
      accountId: accountId,
      platform: 'amazon',
      text: text,
    };
    const fileContent = JSON.stringify(fileContentJson);
    const buffer = Buffer.from(fileContent);

    const params = {
      Bucket: process.env.AWS_BUCKET_DATA_RECORD,
      Key: 'amazon/' + fileName,
      Body: buffer,
      ContentType: 'application/json',
    };
    try {
      const s3Client = new S3ClientSingleton();
      await s3Client.send(new PutObjectCommand(params));
      console.log(`File uploaded successfully`);
    } catch (err) {
      console.error('Error uploading file:', err);
    }
  }

  public async uploadMultipleStringsToS3(
    texts: string[],
    userId: string,
    accountId: string,
  ): Promise<void> {
    try {
      const uploadPromises = texts.map((text) => this.uploadStringToS3(text, userId, accountId));
      await Promise.all(uploadPromises);
      console.log('All files uploaded successfully.');
    } catch (err) {
      console.error('Error uploading multiple files:', err);
    }
  }

  protected async scrapeDocument(userDocument: UserDocument) {
    const userId = userDocument.userId;
    const orders: IAmazonOrder[] = [];
    const ordersTextFormat: string[] = [];
    const freshOrders: IAmazonFreshOrder[] = [];
    const decodedHtml = Buffer.from(userDocument.htmlDocument, 'base64');
    const decompressedHtml = zlib.gunzipSync(decodedHtml).toString();
    const $ = cheerio.load(decompressedHtml);
    $('div.js-order-card').each((index, element) => {
      const elementHtml = cheerio.load(element);
      elementHtml('script').remove();
      elementHtml('style').remove();
      elementHtml('noscript').remove();
      const text = elementHtml.text().replace(/\s+/g, ' ');
      ordersTextFormat.push(text);
      const id: UUID = randomUUID();
      const orderInfo = $(element).find('.order-info');
      if (orderInfo.length > 0) {
        const orderId = orderInfo.find('.yohtmlc-order-id .value').text().trim();
        const dateColumn = orderInfo.find('.a-column').eq(0);
        const orderDate = new Date(dateColumn.find('.a-size-base').text().trim());
        const totalPrice =
          orderInfo
            .find('.yohtmlc-order-total .a-size-base .value')
            .text()
            .trim()
            .split('Rs. ')[1] ??
          orderInfo.find('.yohtmlc-order-total .a-size-base .value').text().trim();
        const shipedTo = orderInfo.find('.recipient .a-declarative');
        const popoverDataAttr = shipedTo.attr('data-a-popover');
        const address = popoverDataAttr ? this.getOrderAddress(popoverDataAttr) : undefined;
        const items: IAmazonOrderItem[] = this.getOrderItems(element);
        if (items.length === 0) {
          const amazonFreshItems = this.getAmazonFreshItems(element);
          ordersTextFormat[ordersTextFormat.length - 1] += amazonFreshItems
            .map((item) => item.name)
            .join(', ');
          freshOrders.push({
            id: id,
            userId: userDocument.userId,
            orderId: orderId,
            account: userDocument.account!,
            orderDate: orderDate,
            totalPrice: totalPrice.trim(),
            items: amazonFreshItems,
            address: address?.address,
            state: address?.state,
            country: address?.country,
          });
        } else {
          orders.push({
            id: id,
            userId: userDocument.userId,
            orderId: orderId,
            account: userDocument.account!,
            orderDate: orderDate,
            totalPrice: totalPrice.trim(),
            items: items,
            address: address?.address,
            state: address?.state,
            country: address?.country,
          });
        }
      } else {
        const orderId = $(element).find('.yohtmlc-order-id .a-color-secondary').eq(1).text().trim();
        const addressAndDateSection = $(element).find('.a-row').eq(0);
        const orderDate = addressAndDateSection.find('.a-column').eq(0).find('.a-row').eq(1).text();
        const totalPrice = addressAndDateSection
          .find('.a-column')
          .eq(1)
          .find('.a-row')
          .eq(1)
          .text()
          .replace('₹', '')
          .trim();
        const addressSection = addressAndDateSection.find('.yohtmlc-recipient .a-popover-preload');
        const address = addressSection.find('.a-row').eq(1).text();
        const country = addressSection.find('.a-row').eq(2).text();
        const items = this.getOrderItems(element);
        orders.push({
          id: id,
          userId: userDocument.userId,
          orderId: orderId,
          account: userDocument.account!,
          orderDate: new Date(this.cleanString(orderDate)),
          totalPrice: this.cleanString(totalPrice),
          items: items,
          address: this.cleanString(address),
          country: this.cleanString(country),
        });
      }
    });
    return { ordersTextFormat, orders, freshOrders } as AmazonData;
  }
  protected cleanString(str: string) {
    return str.replace(/\\n/g, ' ').replace(/\s+/g, ' ');
  }
  protected getOrderAddress(html: string) {
    const $ = cheerio.load(html);
    const parsedPopoverData = JSON.parse(html);
    const addressL1 = $(parsedPopoverData.inlineContent)
      .find('.displayAddressAddressLine1')
      .text()
      .trim();
    const addressL2 = $(parsedPopoverData.inlineContent)
      .find('.displayAddressAddressLine2')
      .text()
      .trim();
    const state = $(parsedPopoverData.inlineContent)
      .find('.displayAddressCityStateOrRegionPostalCode')
      .text()
      .trim();
    const country = $(parsedPopoverData.inlineContent)
      .find('.displayAddressCountryName')
      .text()
      .trim();
    return { address: `${addressL1}, ${addressL2}`, state: state, country: country };
  }

  protected getOrderItems(html: any) {
    const items: IAmazonOrderItem[] = [];
    const $ = cheerio.load(html);
    $('.a-box.shipment').each((index, product) => {
      const itemImage = $(product).find('img').attr('src');
      const itemName = $(product).find('.yohtmlc-item .a-row').eq(0).text().trim();
      const itemStatus = $(product).find('.js-shipment-info-container .a-row').eq(0).text().trim();
      if (itemImage && itemName) {
        items.push({
          name: itemName,
          image: itemImage,
          status: itemStatus,
        });
      }
    });
    if (items.length == 0) {
      $('.delivery-box').each((index, product) => {
        const itemImage = $(product).find('img').attr('src');
        const itemName = $(product).find('.yohtmlc-product-title').text().trim();
        const itemStatus = $(product).find('.yohtmlc-shipment-status-primaryText').text().trim();
        if (itemImage && itemName) {
          items.push({
            name: this.cleanString(itemName),
            image: itemImage,
            status: this.cleanString(itemStatus),
          });
        }
      });
    }
    if (items.length == 0) {
      const orderdiv = $(html).find('.a-box').eq(1);
      const itemImage = $(orderdiv).find('img').attr('src');
      const itemName = $(orderdiv).find('.yohtmlc-item .a-row').eq(0).text().trim();
      const itemStatus = $(orderdiv).find('.js-shipment-info-container .a-row').eq(0).text().trim();
      if (itemImage && itemName) {
        items.push({
          name: itemName,
          image: itemImage,
          status: itemStatus,
        });
      }
    }
    return items;
  }
  protected getAmazonFreshItems(html: any) {
    const items: IAmazonOrderItem[] = [];
    const $ = cheerio.load(html);
    $('li').each((i, el) => {
      const order = $(el).find('img');
      const itemImage = order.attr('src');
      const itemName = order.attr('alt');
      if (itemImage && itemName) {
        items.push({
          name: itemName,
          image: itemImage,
        });
      }
    });
    return items;
  }

  public async processIdentity(userDocument: UserDocument) {
    const userData: Identity = await this.scrapeProfile(userDocument.htmlDocument);
    if (!userData.userEmail || !userData.userPhoneNumber) {
      throw new Error('Could not fecth email or phonenumber for user');
    }
    const filter = { email: userData.userEmail, phoneNumber: userData.userPhoneNumber };
    const existingAccount: IAmazonAccount | null = await AmazonAccount.findOne(filter);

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
        email: 1,
        isActive: 1,
        lastSessionSync: 1,
        pendingJobCount: 1,
        lastSessionOrderId: 1,
      },
    };
    try {
      const userAccount = await AmazonAccount.findOneAndUpdate(filter, update, options);
      return userAccount;
    } catch (error) {
      throw new Error('Error occured while creating Amazon account');
    }
  }

  protected async scrapeProfile(profileDocument: string) {
    const decodedHtml = Buffer.from(profileDocument, 'base64');
    const decompressedHtml = zlib.gunzipSync(decodedHtml).toString();
    const $ = cheerio.load(decompressedHtml);

    const userEmail =
      $('[id*="EMAIL"] div.a-column.a-span8.a-spacing-base.a-ws-span9 div.a-row.a-ws-row')
        .eq(1)
        .text()
        .trim() ?? null;

    const userPhoneNumber =
      $(
        '[id*="MOBILE_NUMBER"] div.a-column.a-span8.a-spacing-base.a-ws-span9 div.a-row.a-ws-row [class*="phoneNumber"]',
      )
        .text()
        .trim() ?? null;

    return { userEmail, userPhoneNumber } as Identity;
  }
  public async getLatestOrder(userId: string, amazonAccountId: string) {
    const order = await AmazonOrder.find({ userId: userId, account: amazonAccountId })
      .sort({
        ['orderDate']: -1,
      })
      .limit(1);
    const freshOrder = await AmazonFreshOrder.find({
      userId: userId,
      account: amazonAccountId,
    })
      .sort({
        ['orderDate']: -1,
      })
      .limit(1);
    const lastestOrder =
      (order[0]?.orderDate ?? 0) > (freshOrder[0]?.orderDate ?? 0) ? order[0] : freshOrder[0];
    return lastestOrder?.orderId ?? null;
  }
}
