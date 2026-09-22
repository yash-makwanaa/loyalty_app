import { Request, Response } from 'express';
import { UserAlert } from '../../models';
import { ALERT_STATUS } from '../../utils/constants';
import { BadRequestError } from '@cashoco/shared';

export const getAlerts = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const alerts = await UserAlert.aggregate([
    { $match: { userId: userId } },
    {
      $lookup: {
        from: 'usertodos',
        localField: 'todoId',
        foreignField: 'id',
        as: 'todoDetails',
      },
    },
    { $unwind: '$todoDetails' },
    {
      $project: {
        _id: 0,
        id: 1,
        userId: 1,
        tokenTicker: 1,
        targetPrice: 1,
        alertType: 1,
        status: 1,
        userMessage: '$todoDetails.name',
        createdAt: 1,
      },
    },
  ]);
  res.json(alerts).status(200);
};

export const deleteAlerts = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const alertId = req.params.id;
  const alert = await UserAlert.findOneAndUpdate(
    { id: alertId, status: ALERT_STATUS.CREATED },
    { status: ALERT_STATUS.CANCELLED },
  );
  if (!alert) {
    throw new BadRequestError('Alert not found');
  }
  res.json(alert).status(200);
};
