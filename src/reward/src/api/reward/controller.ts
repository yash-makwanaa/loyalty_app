import { Request, Response } from 'express';
import { BadRequestError, IEvent, logger, topicsRegistry } from '@cashoco/shared';
import {
  IUserAccountReward,
  RewardCreditEvent,
  UserAccountReward,
  UserWithdrawl,
} from '../../models';
import TOPICS from '../../kafka/config';
import REWARDTYPES from '../../utils/reward-type';
import REWARDEVENTS from '../../utils/reward-events';

export const rewards = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const platform = req.params.platform;
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  let result;
  let match: any = { userId: userId };
  const isPlatformSupported = Object.values(REWARDTYPES).includes(platform as REWARDTYPES);
  let withdrawnRewards = 0;
  if (!platform) {
    const result = await UserWithdrawl.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: null, totalPoints: { $sum: '$rewardPoints' } } },
    ]);
    withdrawnRewards = result[0] ? result[0].totalPoints : 0;
  } else if (platform && !isPlatformSupported) {
    throw new BadRequestError(`The provided platform: ${platform} is not supported`);
  } else if (platform && isPlatformSupported) {
    match = { userId: userId, rewardType: platform };
  }
  try {
    result = await UserAccountReward.aggregate([
      {
        $match: match,
      },
      {
        $group: {
          _id: null,
          totalPoints: { $sum: '$rewardPoints' },
          latestUpdatedAt: { $max: '$updatedAt' },
          lastDailyReward: {
            $max: {
              $cond: [{ $eq: ['$rewardType', REWARDTYPES.DAILY_BONUS] }, '$updatedAt', null],
            },
          },
        },
      },
    ]);
    const total = (result[0] ? result[0].totalPoints : 0) - withdrawnRewards;
    const response = {
      points: {
        value: total,
        decimals: 2,
        lastUpdated: result.length > 0 ? result[0].latestUpdatedAt : null,
      },
      lastDailyReward: result.length > 0 ? result[0].lastDailyReward : null,
    };
    res.json(response).status(200);
  } catch (error) {
    throw new BadRequestError('Error while fetching details');
  }
};

export const dailyReward = async (req: Request, res: Response) => {
  logger.info(`request ID ${req.header('x-request-id')}`);
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const dailyBonus = process.env.DAILY_LOGIN_BONUS ?? 0;
  const producer = req.app.locals.kafkaProducer;
  const currentDate = new Date();
  const filter = { accountId: userId, rewardType: REWARDTYPES.DAILY_BONUS };
  const userAccountReward: IUserAccountReward | null = await UserAccountReward.findOne(filter);
  if (userAccountReward) {
    logger.info(typeof userAccountReward.updatedAt);
    const lastClaimedDate = new Date(userAccountReward.updatedAt);
    const difference = currentDate.getTime() - lastClaimedDate.getTime();
    if (difference < 24 * 60 * 60 * 1000) {
      throw new BadRequestError('Daily reward can be only claimed once in 24 hours');
    }
  }
  const update = {
    ...filter,
    updatedAt: currentDate,
    userId: userId,
    $inc: {
      rewardPoints: dailyBonus,
    },
  };
  const options = {
    upsert: true,
    new: true,
    runValidators: true,
  };
  try {
    await UserAccountReward.findOneAndUpdate(filter, update, options);
    const kafkaEvent: IEvent = {
      event_type: topicsRegistry[TOPICS.REWARD].produce_daily_bonus_credited(),
      data: {
        user_id: userId,
        reward_points: dailyBonus,
        reward_type: REWARDEVENTS.DAILY_BONUS,
        created_at: currentDate.toISOString(),
        tracker_id: trackerId,
      },
    };
    producer.sendMessage(TOPICS.REWARD, kafkaEvent);
  } catch (error: any) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError(`Error while saving user account credit ${error.message}`);
  }

  const result = await UserAccountReward.aggregate([
    {
      $match: { userId: userId },
    },
    {
      $group: {
        _id: null,
        totalPoints: { $sum: '$rewardPoints' },
      },
    },
  ]);
  const response = {
    totalRewards: result.length > 0 ? result[0].totalPoints : 0,
  };
  res.json(response).status(200);
};

export const view = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const filter = req.query.filter;
  const offset = +(req.query.offset ?? 0);
  const limit = +(req.query.limit ?? 10);
  const match = { userId: userId, ...(filter && { rewardType: filter }) };
  try {
    const total = await RewardCreditEvent.countDocuments(match);
    const result = await RewardCreditEvent.aggregate([
      {
        $match: match,
      },
      { $sort: { createdAt: -1 } },
      { $skip: offset },
      { $limit: limit },
      {
        $project: {
          weight: '$rewardPoints',
          title: '$connection',
          subtitle: '$rewardType',
          date: '$createdAt',
        },
      },
    ]);
    res
      .json({
        filters: Object.values(REWARDEVENTS),
        totalRecords: total,
        history: result,
      })
      .status(200);
  } catch (error: any) {
    throw new BadRequestError(`Error while retriving data`);
  }
};
