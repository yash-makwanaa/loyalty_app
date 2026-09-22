import * as grpc from '@grpc/grpc-js';
import { lifi } from '../build';
import { exchangeTokensAction, ExchangeTokensParams } from '../../actions';

export class LifiExecutor extends lifi.web3.UnimplementedLifiService {
  // async exchangeTokens(
  //   call: grpc.ServerUnaryCall<lifi.web3.ExchangeTokensRequest, lifi.web3.ExchangeTokensResponse>,
  //   callback: grpc.sendUnaryData<lifi.web3.ExchangeTokensResponse>,
  // ): Promise<void> {
  //   const { userId, swaps } = call.request.toObject();
  //   const result = await exchangeTokensAction(userId!, swaps as ExchangeTokensParams[]);
  //   const response = lifi.web3.ExchangeTokensResponse.fromObject({ results: result });
  //   callback(null, response);
  // }
  async exchangeTokens(
    call: grpc.ServerUnaryCall<lifi.web3.ExchangeTokensRequest, lifi.web3.ExchangeTokensResponse>,
    callback: grpc.sendUnaryData<lifi.web3.ExchangeTokensResponse>,
  ): Promise<void> {
    // const { userId, swaps } = call.request.toObject();
    const {
      userId,
      buyTokenTicker,
      amount,
      sellTokenTicker,
      buyTokenAddress,
      sellTokenAddress,
      fromChain,
      toChain,
      walletType,
    } = call.request.toObject();
    // const result = await exchangeTokensAction(userId!, swaps as ExchangeTokensParams[]);
    const result = await exchangeTokensAction({
      walletType: walletType!,
      userId: userId!,
      buyTokenTicker: buyTokenTicker!,
      amount: amount!,
      sellTokenTicker: sellTokenTicker!,
      buyTokenAddress: buyTokenAddress!,
      sellTokenAddress: sellTokenAddress!,
      fromChain: fromChain!,
      toChain: toChain!,
    });
    const response = lifi.web3.ExchangeTokensResponse.fromObject(result);
    callback(null, response);
  }
}
