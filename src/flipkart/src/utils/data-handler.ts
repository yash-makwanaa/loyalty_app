import { logger, singleton } from '@cashoco/shared';
import * as cheerio from 'cheerio';
import { UUID, randomUUID } from 'crypto';
import { FlipkartAccount, FlipkartOrder, IFlipkartAccount, IFlipkartOrder } from '../models';
import * as zlib from 'zlib';

export interface IdentityDocument {
  htmlDocument: string;
  userId: string;
}

export interface DataDocument {
  document: string;
  userId: string;
  account: string;
}

export interface FlipkartData {
  orders: IFlipkartOrder[];
}

export interface Identity {
  userName: string;
  userEmail: string;
  userPhoneNumber: string;
}

@singleton
export class FlipkartDataHandler {
  public async processData(dataDocument: DataDocument) {
    const flipkartData: FlipkartData | undefined = await this.extractData(dataDocument);
    try {
      const insertedDocs = await FlipkartOrder.insertMany(flipkartData?.orders, { ordered: false });
      return { insertedDocs: insertedDocs.length };
    } catch (err: any) {
      logger.info(`Error while adding data to the Database ${JSON.stringify(err)}`);
      return { insertedDocs: err.insertedDocs.length };
    }
  }

  protected async extractData(dataDocument: DataDocument) {
    const decodedHtml = Buffer.from(dataDocument.document, 'base64');
    const decompressedHtml = zlib.gunzipSync(decodedHtml).toString();
    const document = JSON.parse(decompressedHtml);
    let orders: IFlipkartOrder[] = [];
    if (Array.isArray(document.orders)) {
      for (let element of document.orders) {
        const orderId = element.orderMetaData.orderId;
        for (const key in element.units) {
          const id = randomUUID();
          if (element.units[key].reverseLegDataBag.returnTracking.length > 0) {
            continue;
          }
          const listingId = element.units[key].metaData.listingId;
          const itemName = element.productDataBag[listingId].productBasicData.title;
          let existingItem = orders.find(
            (obj, index) => obj.itemName === itemName && obj.orderId === orderId,
          );
          if (existingItem) {
            const index = orders.findIndex(
              (obj) => obj.itemName === itemName && obj.orderId === orderId,
            );
            orders[index].quantity++;
          } else {
            const brand = element.productDataBag[listingId].productAttribute.brand;
            const itemColor = element.productDataBag[listingId].productAttribute.color;
            const itemSize = element.productDataBag[listingId].productAttribute.size;
            const itemImage =
              element.productDataBag[listingId].productBasicData.imageLocation['0x0'];
            const category = element.productDataBag[listingId].productBasicData.category;
            const itemUrl = element.productDataBag[listingId].productBasicData.url;
            const deliveryDate = new Date(
              element.units[key].deliveryDataBag.promiseDataBag.actualDeliveredDate ??
                element.units[key].deliveryDataBag.promiseDataBag.promisedDate,
            );
            const price = +element.units[key].moneyDataBag.amount;
            const sellingPrice = +element.units[key].moneyDataBag.itemSellingPrice;
            let paymentMethod: string[] = [];
            element.units[key].moneyDataBag.paymentMethods.forEach((element: any) => {
              if (element.paymentMode) {
                paymentMethod.push(...element.paymentMode);
              }
            });
            orders.push({
              id: id,
              userId: dataDocument.userId,
              account: dataDocument.account!,
              orderId: orderId,
              deliveryDate: deliveryDate,
              price: price,
              paymentMethods: paymentMethod!,
              itemName: itemName,
              itemImage: itemImage,
              itemColor: itemColor,
              brand: brand,
              itemSize: itemSize,
              category: category,
              itemUrl: itemUrl,
              sellingPrice: sellingPrice,
              quantity: 1,
            });
          }
        }
      }
      return { orders } as FlipkartData;
    }
  }

  public async processIdentity(userDocument: IdentityDocument) {
    const userData: Identity = await this.scrapeProfile(userDocument.htmlDocument);
    const filter = { email: userData.userEmail, phoneNumber: userData.userPhoneNumber };
    const existingAccount: IFlipkartAccount | null = await FlipkartAccount.findOne(filter);

    logger.info(`Existing User : ${JSON.stringify(existingAccount)}`);

    if (existingAccount != null && existingAccount.userId != userDocument.userId) {
      const err = new Error('Email is linked to another account.');
      (err as any).errorCode = 409;
      throw err;
    }
    const update = {
      ...filter,
      name: userData.userName,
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
      const userAccount = await FlipkartAccount.findOneAndUpdate(filter, update, options);
      return userAccount;
    } catch (error) {
      throw new Error('Error occured while creating Flipkart account');
    }
  }

  protected async scrapeProfile(profileDocument: string) {
    const decodedHtml = Buffer.from(profileDocument, 'base64');
    const decompressedHtml = zlib.gunzipSync(decodedHtml).toString();
    const $ = cheerio.load(decompressedHtml);

    const lastNameElement = $('input[id*="lastName"]');
    const lastName = lastNameElement.attr('value')?.trim();

    const firstNameElement = $('input[id*="firstName"]');
    const firstName = firstNameElement.attr('value')?.trim();

    const userName = `${firstName} ${lastName}`;

    const emailElement = $('input[id*="emailId"]');
    const userEmail = emailElement.attr('value');

    const phoneNumberElement = $('input[id*="phone"]');
    const userPhoneNumber = phoneNumberElement.attr('value');

    return { userName, userEmail, userPhoneNumber } as Identity;
  }
  public async getLatestOrder(userId: string, flipkartAccountId: string) {
    const order = await FlipkartOrder.find({ userId: userId, account: flipkartAccountId })
      .sort({
        ['deliveryDate']: -1,
      })
      .limit(1);
    return order[0] ? order[0].orderId : null;
  }
}
