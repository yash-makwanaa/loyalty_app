import { BadRequestError, logger } from '@cashoco/shared';
import { Request, Response } from 'express';
import { AmazonFreshOrder, AmazonOrder } from '../../models';
import { INSIGHT_TYPES } from '../../utils';

export const insight = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  logger.info(`Request Id :${trackerId}`);
  const userId = req.currentUser?.user_id;
  const currentDate = new Date();
  const startMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
  const monthlySpendQuery: any[] = [
    {
      $match: {
        userId: userId,
        orderDate: { $gte: startMonth },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$orderDate' },
          month: { $month: '$orderDate' },
        },
        totalPrice: {
          $sum: {
            $cond: {
              if: {
                $regexMatch: {
                  input: {
                    $reduce: {
                      input: { $split: ['$totalPrice', ','] },
                      initialValue: '',
                      in: { $concat: ['$$value', '$$this'] },
                    },
                  },
                  regex: /^[0-9]+(\.[0-9]+)?$/,
                },
              },
              then: {
                $toDouble: {
                  $reduce: {
                    input: { $split: ['$totalPrice', ','] },
                    initialValue: '',
                    in: { $concat: ['$$value', '$$this'] },
                  },
                },
              },
              else: 0,
            },
          },
        },
      },
    },
    {
      $sort: {
        '_id.year': 1,
        '_id.month': 1,
      },
    },
  ];
  let allOrders: any[] = [];
  try {
    const orders = await AmazonOrder.aggregate(monthlySpendQuery);
    const freshOrders = await AmazonFreshOrder.aggregate(monthlySpendQuery);
    allOrders = [...freshOrders, ...orders];
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError(`Error while retrieving records ${JSON.stringify(error)}`);
  }
  try {
    const result = [];
    if (allOrders.length > 0) {
      const resultMap = allOrders.reduce((acc: any, cur: any) => {
        if (!acc[cur._id.month]) {
          acc[cur._id.month] = cur.totalPrice;
        } else {
          acc[cur._id.month] += cur.totalPrice;
        }
        return acc;
      }, {});
      const labels: string[] = [];
      const data: number[] = [];
      while (startMonth <= currentDate) {
        const monthName = startMonth.toLocaleString('default', { month: 'short' });
        const month = startMonth.getMonth() + 1;
        if (resultMap[month]) {
          data.push(resultMap[month]);
        } else {
          data.push(0);
        }
        labels.push(monthName);
        startMonth.setMonth(startMonth.getMonth() + 1);
      }
      result.push({
        type: INSIGHT_TYPES.BAR,
        text: 'Amazon',
        subtext: 'Spending insights',
        labels,
        data,
        x_axis_label: 'Month',
        y_axis_label: 'Spends',
        dataFound: true,
      });
    } else {
      result.push({
        type: INSIGHT_TYPES.BAR,
        text: 'Amazon',
        subtext: 'Spending insights',
        labels: [],
        data: [],
        x_axis_label: 'Month',
        y_axis_label: 'Spends',
        dataFound: false,
      });
    }
    res.json(result).status(200);
  } catch (error) {
    logger.info(JSON.stringify(error));
    throw new BadRequestError(`Error while processing data ${JSON.stringify(error)}`);
  }
};
