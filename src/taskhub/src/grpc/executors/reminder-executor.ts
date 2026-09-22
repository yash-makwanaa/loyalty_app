import * as grpc from '@grpc/grpc-js';
import { reminder } from '../build';
import { addReminderAction, deleteReminderAction, getRemindersAction } from '../../actions';

export class ReminderExecutor extends reminder.taskhub.UnimplementedReminderService {
  async getReminders(
    call: grpc.ServerUnaryCall<
      reminder.taskhub.GetRemindersRequest,
      reminder.taskhub.GetRemindersResponse
    >,
    callback: grpc.sendUnaryData<reminder.taskhub.GetRemindersResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();
    const result = await getRemindersAction({ userId: userId! });
    const response = reminder.taskhub.GetRemindersResponse.fromObject({ ...result });
    callback(null, response);
  }

  async addReminder(
    call: grpc.ServerUnaryCall<
      reminder.taskhub.AddReminderRequest,
      reminder.taskhub.AddReminderResponse
    >,
    callback: grpc.sendUnaryData<reminder.taskhub.AddReminderResponse>,
  ): Promise<void> {
    const {
      userId,
      trackerId,
      title,
      content,
      repeatPattern,
      maxIterations,
      scheduleDateTime,
      cooldownPeriodInSeconds,
      intent,
    } = call.request.toObject();
    const metadata = call.metadata.toJSON();
    const userInfo = JSON.parse(metadata['user'][0].toString()).user_info;
    const result = await addReminderAction({
      userId: userId!,
      trackerId: trackerId!,
      title: title!,
      intent: intent!,
      content: content!,
      repeatPattern: repeatPattern!,
      maxIterations: +maxIterations!,
      scheduleDateTime: scheduleDateTime!,
      cooldownPeriodInSeconds: +cooldownPeriodInSeconds!,
      userInfo: userInfo,
    });
    const response = reminder.taskhub.AddReminderResponse.fromObject({ ...result });
    callback(null, response);
  }

  async deleteReminder(
    call: grpc.ServerUnaryCall<
      reminder.taskhub.DeleteReminderRequest,
      reminder.taskhub.DeleteReminderResponse
    >,
    callback: grpc.sendUnaryData<reminder.taskhub.DeleteReminderResponse>,
  ): Promise<void> {
    const { id, userId, trackerId } = call.request.toObject();
    const result = await deleteReminderAction({
      id: id!,
      userId: userId!,
      trackerId: trackerId!,
    });
    const response = reminder.taskhub.DeleteReminderResponse.fromObject({ ...result });
    callback(null, response);
  }
}
