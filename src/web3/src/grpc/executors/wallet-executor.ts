import * as grpc from '@grpc/grpc-js';
import { wallet } from '../build';
import { getWalletInfoAction } from '../../actions';

export class WalletExecutor extends wallet.web3.UnimplementedWalletService {
  async getWalletInfo(
    call: grpc.ServerUnaryCall<wallet.web3.GetWalletInfoRequest, wallet.web3.GetWalletInfoResponse>,
    callback: grpc.sendUnaryData<wallet.web3.GetWalletInfoResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();
    const result = await getWalletInfoAction({ userId: userId! });
    const response = wallet.web3.GetWalletInfoResponse.fromObject({  ...result});
    callback(null, response);
  }
}
