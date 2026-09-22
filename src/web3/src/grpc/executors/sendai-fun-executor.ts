// import * as grpc from '@grpc/grpc-js';
// import { sendai } from '../build';
// import { swapTokensAction, transferAction } from '../../actions';

// export class SendAIFunExecutor extends sendai.web3.UnimplementedSendAIService {
//   async swapTokens(
//     call: grpc.ServerUnaryCall<sendai.web3.SwapTokensRequest, sendai.web3.SwapTokensResponse>,
//     callback: grpc.sendUnaryData<sendai.web3.SwapTokensResponse>,
//   ): Promise<void> {
//     const { userId, buyTokenTicker, buyTokenAddress, amount, sellTokenTicker, sellTokenAddress } =
//       call.request.toObject();
//     const result = await swapTokensAction({
//       userId: userId!,
//       amount: amount!,
//       buyTokenTicker,
//       buyTokenAddress,
//       sellTokenTicker,
//       sellTokenAddress,
//     });
//     const response = sendai.web3.SwapTokensResponse.fromObject({ ...result });
//     callback(null, response);
//   }
//   async transfer(
//     call: grpc.ServerUnaryCall<sendai.web3.TransferRequest, sendai.web3.TransferResponse>,
//     callback: grpc.sendUnaryData<sendai.web3.TransferResponse>,
//   ): Promise<void> {
//     const { userId, amount, recipientAddress, tokenTicker, tokenAddress } = call.request.toObject();
//     const result = await transferAction({
//       userId: userId!,
//       amount: amount!,
//       recipientAddress: recipientAddress!,
//       tokenTicker,
//       tokenAddress
//     });
//     const response = sendai.web3.TransferResponse.fromObject({ ...result });
//     callback(null, response);
//   }
// }
