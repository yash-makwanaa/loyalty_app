import * as grpc from '@grpc/grpc-js';
import { notificationModule } from '../build';
import { sendNotificationAction } from '../../actions/send';

export class NotificationExecutor extends notificationModule.notification
  .UnimplementedNotificationService {
  async SendNotification(
    call: grpc.ServerUnaryCall<
      notificationModule.notification.SendNotificationRequest,
      notificationModule.notification.SendNotificationResponse
    >,
    callback: grpc.sendUnaryData<notificationModule.notification.SendNotificationResponse>,
  ): Promise<void> {
    const metadata = call.metadata.toJSON();
    const phoneNumber = JSON.parse(metadata['user'][0].toString()).user_info.phone_number;
    const { topic, title, message } = call.request.toObject();

    const result = await sendNotificationAction({
      topic: topic!,
      title: title!,
      message: message!,
      phoneNumber: phoneNumber!,
    });

    const response = notificationModule.notification.SendNotificationResponse.fromObject({
      ...result,
    });
    callback(null, response);
  }
}
