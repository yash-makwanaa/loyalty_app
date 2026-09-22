import { Request, Response } from 'express';
import { UserReminder } from '../../models';
import { IEvent, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../../kafka/config';

export const getReminders = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const reminders = await UserReminder.aggregate([
    { $match: { userId: userId } },
    {
      $lookup: {
        from: "usertodos", 
        localField: "todoId", 
        foreignField: "id", 
        as: "todoDetails", 
      },
    },
    { $unwind: "$todoDetails" },
    {
      $project: {
        _id: 0, 
        id: 1,
        userId: 1,
        content: 1,
        repeat: 1,
        scheduleTime:"$scheduleDateTime",
        currentIterations: 1,
        title: "$todoDetails.name",
      },
    },
    { $sort: { scheduleDateTime: 1 } },
  ]);
  res.json(reminders).status(200);
};

export const deleteReminders = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const reminderId = req.params.id;
  const producer = req.app.locals.kafkaProducer;
  const reminder = await UserReminder.findOneAndDelete({ id: reminderId });
  const kafkaEvent: IEvent = {
    event_type: topicsRegistry[TOPICS.TASK_HUB].produce_delete_reminder(),
    data: {
      userId: userId,
      trackerId: trackerId,
      reminderId: reminderId,
    },
  };
  producer.sendMessage(TOPICS.TASK_HUB, kafkaEvent);
  res.json(reminder).status(200);
};
