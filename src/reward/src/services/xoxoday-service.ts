import { logger, singleton } from '@cashoco/shared';
import axios from 'axios';
import { randomUUID } from 'crypto';

@singleton
export class XoxodayService {
  accessToken = process.env.XOXODAY_ACCESS_TOKEN;
  xoxodayBaseUrl = process.env.XOXODAY_BASE_URL;

  async getVouchers(brand: string) {
    const options = {
      method: 'POST',
      url: this.xoxodayBaseUrl,
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        authorization: 'Bearer ' + this.accessToken,
      },
      data: {
        query: 'plumProAPI.mutation.getVouchers',
        tag: 'plumProAPI',
        variables: {
          data: {
            limit: 10,
            page: 1,
            exchangeRate: 1,
            sort: { field: 'name', order: 'ASC' },
            filters: [
              { key: 'productName', value: brand },
              { key: 'country', value: 'india' },
            ],
          },
        },
      },
    };
    try {
      const response = await axios.request(options);
      return response.data.data.getVouchers.data;
    } catch (error) {
      logger.info(JSON.stringify(error));
      throw new Error(`error while fetching data`);
    }
  }
  async placeOrder(productId: string, denomination: number) {
    const poNumber = randomUUID();
    const options = {
      method: 'POST',
      url: this.xoxodayBaseUrl,
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        authorization: 'Bearer ' + this.accessToken,
      },
      data: {
        query: 'plumProAPI.mutation.placeOrder',
        tag: 'plumProAPI',
        variables: {
          data: {
            productId: productId,
            quantity: 1,
            denomination: denomination,
            poNumber: poNumber,
            notifyReceiverEmail: 0,
            notifyAdminEmail: 0,
          },
        },
      },
    };
    try {
      const response = await axios.request(options);
      return { ...response.data.data.placeOrder.data, poNumber };
    } catch (error) {
      logger.info(JSON.stringify(error));
      throw new Error('error while placing order');
    }
  }
}
