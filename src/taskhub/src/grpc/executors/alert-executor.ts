import * as grpc from '@grpc/grpc-js';
import { alert } from '../build';
import { createAlertAction } from '../../actions';

export class AlertExecutor extends alert.taskhub.UnimplementedAlertService {
  async createAlert(
    call: grpc.ServerUnaryCall<alert.taskhub.CreateAlertRequest, alert.taskhub.CreateAlertResponse>,
    callback: grpc.sendUnaryData<alert.taskhub.CreateAlertResponse>,
  ): Promise<void> {
    const { userId, tokenTicker, targetPrice, currentPrice, action, intent, alertType } =
      call.request.toObject();
    const metadata = call.metadata.toJSON();
    const userInfo = JSON.parse(metadata['user'][0].toString()).user_info;
    const result = await createAlertAction({
      userId: userId!,
      tokenTicker: tokenTicker!,
      targetPrice: targetPrice!,
      currentPrice: currentPrice!,
      action: action!,
      intent: intent!,
      alertType: alertType!,
      userInfo: userInfo,
    });
    const response = alert.taskhub.CreateAlertResponse.fromObject({ ...result });
    callback(null, response);
  }
}
