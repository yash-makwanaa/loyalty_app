import { logger } from '@cashoco/shared';
import { XoxodayService } from '../services';
import { Voucher } from '../models';
import { brandRegistry } from '.';

export const updateDbVoucherRecords = async () => {
  const xoxodayClient = new XoxodayService();
  let vouchers: any = [];

  for (let brand in brandRegistry) {
    try {
      const result = await xoxodayClient.getVouchers(brandRegistry[brand].brandName);
      const voucher = result.map((voucher: any) => {
        return { ...voucher, brandId: brand };
      });
      vouchers.push(...voucher);
    } catch (error) {
      logger.error(JSON.stringify(error));
    }
  }
  const bulk = vouchers.map((voucherData: any) => {
    const {
      productId,
      name,
      valueDenominations,
      countryCode,
      currencyCode,
      deliveryType,
      valueType,
      ...remainingData
    } = voucherData;

    return {
      updateOne: {
        filter: { xoxoProductId: productId.toString(), brandId: voucherData.brandId },
        update: {
          $set: {
            name: name,
            valueDenominations: valueDenominations,
            countryCode: countryCode,
            currencyCode: currencyCode,
            deliveryType: deliveryType,
            valueType: valueType,
            xoxoPayload: remainingData,
          },
        },
        upsert: true,
      },
    };
  });
  try {
    const result = await Voucher.bulkWrite(bulk);
    logger.info(`vouchers updated successfully`);
  } catch (error) {
    logger.info(JSON.stringify(error));
  }
};
