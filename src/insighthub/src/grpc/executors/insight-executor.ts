import * as grpc from '@grpc/grpc-js';
import { insight } from '../build';
import { getDailyInsightAction } from '../../actions';

export class InsightExecutor extends insight.insighthub.UnimplementedInsightService {
  async dailyInsight(
    call: grpc.ServerUnaryCall<
      insight.insighthub.DailyInsightRequest,
      insight.insighthub.DailyInsightResponse
    >,
    callback: grpc.sendUnaryData<insight.insighthub.DailyInsightResponse>,
  ): Promise<void> {
    const metadata = call.metadata.toJSON();
    const result = await getDailyInsightAction();
    const response = insight.insighthub.DailyInsightResponse.fromObject({ ...result });
    callback(null, response);
  }
}
