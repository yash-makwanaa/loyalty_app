import * as grpc from '@grpc/grpc-js';
import { whaleAlert } from '../build';
import { getWhaleAlertsAction } from '../../actions';

export class WhaleAlertExecutor extends whaleAlert.insighthub.UnimplementedWhaleAlertService {
  async getWhaleAlerts(
    call: grpc.ServerUnaryCall<
      whaleAlert.insighthub.GetWhaleAlertsRequest,
      whaleAlert.insighthub.GetWhaleAlertsResponse
    >,
    callback: grpc.sendUnaryData<whaleAlert.insighthub.GetWhaleAlertsResponse>,
  ): Promise<void> {
    const { chain, amount, limit, offset } = call.request.toObject();
    const result = await getWhaleAlertsAction({ chain, amount, limit, offset });
    const response = whaleAlert.insighthub.GetWhaleAlertsResponse.fromObject({ ...result });
    callback(null, response);
  }
}
