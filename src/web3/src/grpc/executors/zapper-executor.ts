import * as grpc from '@grpc/grpc-js';
import { zapper } from '../build';
import { getUserPortfolioAction } from '../../actions';

export class ZapperExecutor extends zapper.web3.UnimplementedZapperService {
  async getUserPortfolio(
    call: grpc.ServerUnaryCall<
      zapper.web3.GetUserPortfolioRequest,
      zapper.web3.GetUserPortfolioResponse
    >,
    callback: grpc.sendUnaryData<zapper.web3.GetUserPortfolioResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();
    const result = await getUserPortfolioAction({ userId: userId! });
    const response = zapper.web3.GetUserPortfolioResponse.fromObject({ ...result });
    callback(null, response);
  }
}
