import { Request, Response } from 'express';
import { brandRegistry } from '../../vouchers';
import { BadRequestError, logger } from '@cashoco/shared';
import { Brand, UserAccountReward, UserVoucher, UserWithdrawl, Voucher } from '../../models';
import { CONSTANTS } from '../../utils';

export const brands = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const country_code = req.currentUser?.user_info.country_code;
  let result: any = [];
  Object.keys(brandRegistry).forEach((x) => {
    const brandClass = brandRegistry[x];
    result.push({
      id: x,
      displayName: brandClass.displayName,
      logo: brandClass.logo,
      backgroundColor: brandClass.backgroundColor,
      isFeatured: brandClass.isFeatured,
      isLocked: country_code !== 'IN',
    });
  });
  let userVoucherCount = 0;
  try {
    userVoucherCount = await UserVoucher.countDocuments({ userId: userId });
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError('Error retreving vouchers');
  }
  res.json({ brands: result, claimedVoucherCount: userVoucherCount }).status(200);
};

export const brandDetail = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const brandId = req.params.brandId;
  let brand;
  try {
    brand = await Brand.findOne({ id: brandId });
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError('error while fetching brand details');
  }
  if (!brand) {
    throw new BadRequestError(' Specified brand does not exists');
  }
  let vouchers;
  try {
    vouchers = await Voucher.aggregate([
      { $match: { brandId: brandId, valueType: 'fixed_denomination', deliveryType: 'realtime' } },
      { $project: { id: 1, brandId: 1, name: 1, valueDenominations: 1 } },
    ]);
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError('error while fetching vouchers');
  }
  let userRewardPoints = 0;
  try {
    const userPointsResult = await UserAccountReward.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: null, totalPoints: { $sum: '$rewardPoints' } } },
    ]);

    const withdrawnPointsResult = await UserWithdrawl.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: null, totalPoints: { $sum: '$rewardPoints' } } },
    ]);
    const userPoints = userPointsResult.length > 0 ? userPointsResult[0].totalPoints : 0;
    const withdrawnRewards =
      withdrawnPointsResult.length > 0 ? withdrawnPointsResult[0].totalPoints : 0;
    userRewardPoints = userPoints - withdrawnRewards;
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError('Error while fetching user reward-points');
  }
  let newVouchers = [];
  for (let voucher of vouchers) {
    const valueDenominations = voucher.valueDenominations.split(',');
    for (let valueDenomination of valueDenominations) {
      if (+valueDenomination <= 100) {
        const rewardPoints = +valueDenomination * CONSTANTS.POINTS_TO_AMOUNT_FRACTION;
        newVouchers.push({
          ...voucher,
          valueDenominations: +valueDenomination,
          rewardPoints: rewardPoints,
          isActive: userRewardPoints >= rewardPoints,
        });
      }
    }
  }
  res.json(newVouchers);
};
