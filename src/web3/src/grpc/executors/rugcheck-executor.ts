import * as grpc from '@grpc/grpc-js';
import { rugcheck } from '../build';
import { getTokenReportAction } from '../../actions';

export class RugcheckExecutor extends rugcheck.web3.UnimplementedRugCheckService {
  async getTokenReport(call: grpc.ServerUnaryCall<rugcheck.web3.GetTokenReportRequest, rugcheck.web3.GetTokenReportResponse>, callback: grpc.sendUnaryData<rugcheck.web3.GetTokenReportResponse>): Promise<void> {
    const { tokenAddress } = call.request.toObject();
    const result = await getTokenReportAction({ tokenAddress: tokenAddress! });
    const response = rugcheck.web3.GetTokenReportResponse.fromObject({ ...result });
    callback(null, response)
  }
}
