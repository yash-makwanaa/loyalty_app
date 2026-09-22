import { Request, Response } from 'express';
import { BadRequestError, IEvent, logger, topicsRegistry } from '@cashoco/shared';
import { UserAccountReward, UserVoucher, UserWithdrawl, Voucher } from '../../models';
import TOPICS from '../../kafka/config';
import { CONSTANTS } from '../../utils';
import { brandRegistry } from '../../vouchers';
import { XoxodayService } from '../../services';
import WITHDRAWLTYPES from '../../utils/withdrawl-type';

export const placeOrder = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  const trackerId = req.header('x-request-id');
  const { voucher_id, denomination } = req.body;
  if (!voucher_id || !denomination) {
    throw new BadRequestError(
      `Required fields not found. Body example { denomination , voucherId }`,
    );
  }
  const rewardPoints = +denomination * CONSTANTS.POINTS_TO_AMOUNT_FRACTION;
  const voucher = await Voucher.findOne({ id: voucher_id });
  if (!voucher) {
    throw new BadRequestError('Voucher does not exists');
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
  if (userRewardPoints < rewardPoints) {
    throw new BadRequestError('Insufficient balance');
  }
  const xoxodayClient = new XoxodayService();
  let result;
  try {
    result = await xoxodayClient.placeOrder(voucher.xoxoProductId, +denomination);
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError('Error while redeming points for voucher');
  }
  const { orderId, poNumber, vouchers, orderStatus, ...xoxoPayload } = result;
  const currentDate = new Date();
  const userVoucher = new UserVoucher({
    voucherId: voucher_id,
    brandId: voucher.brandId,
    userId: userId,
    xoxoOrderId: orderId,
    rewardPoints: rewardPoints,
    poNumber: poNumber,
    validity: vouchers[0].validity,
    voucherCode: vouchers[0].voucherCode,
    amount: vouchers[0].amount,
    orderStatus: orderStatus,
    xoxoPayload: xoxoPayload,
    createdAt: currentDate,
    trackerId: trackerId,
  });
  try {
    await userVoucher.save();
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError('Error while saving user-voucher');
  }
  const userWithdrawl = new UserWithdrawl({
    recieptId: userVoucher.id,
    userId: userId,
    withdrawlType: WITHDRAWLTYPES.VOUCHER,
    rewardPoints: rewardPoints,
    amount: userVoucher.amount,
    createdAt: currentDate,
    trackerId: trackerId,
  });
  try {
    await userWithdrawl.save();
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError('Error while saving user-withdrawl');
  }
  const producer = req.app.locals.kafkaProducer;

  const kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.REWARD].produce_user_withdrawl(),
    data: {
      user_id: userId,
      reward_points: rewardPoints,
      user_withdrawl_id: userWithdrawl.id,
      created_at: currentDate.toISOString(),
      tracker_id: trackerId,
    },
  };
  producer.sendMessage(TOPICS.REWARD, kafkaEvent);
  const response = {
    id: userVoucher.id,
    voucherCode: userVoucher.voucherCode,
    logo: brandRegistry[voucher.brandId].logo,
    validity: userVoucher.validity,
    rewardPoints: userVoucher.rewardPoints,
    date: userVoucher.createdAt,
    amount: userVoucher.amount,
  };
  res.json(response).status(200);
};

export const view = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const userId = req.currentUser?.user_id;
  try {
    const result = await UserVoucher.aggregate([
      {
        $match: { userId: userId },
      },
      {
        $group: {
          _id: '$userId',
          totalVouchers: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          vouchers: {
            $push: {
              id: '$id',
              brandId: '$brandId',
              voucherCode: '$voucherCode',
              validity: '$validity',
              rewardPoints: '$rewardPoints',
              date: '$createdAt',
              amount: '$amount',
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalVouchers: 1,
          totalAmount: 1,
          vouchers: 1,
        },
      },
    ]);
    let newVouchers: any = [];
    if (result[0] && result[0].vouchers) {
      newVouchers = result[0].vouchers.map((element: any) => {
        return {
          ...element,
          logo: brandRegistry[element.brandId].logo,
        };
      });
    }
    const response = {
      totalVoucher: result[0] ? result[0].totalVouchers : 0,
      totalAmount: result[0] ? result[0].totalAmount : 0,
      vouchers: result[0] ? newVouchers : [],
    };
    res.json(response);
  } catch (error) {
    throw new BadRequestError('Error retrieving user data');
  }
};
