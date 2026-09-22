import * as grpc from '@grpc/grpc-js';
import { birdeye } from '../build';
import {
  getTokenHoldersAction,
  getTokenInfoAction,
  getTokenOHLCVAction,
  getTokenTradersAction,
  getTokenTradesAction,
  getTrendingTokensAction,
  getWalletBalanceAction,
} from '../../actions';

export class BirdeyeExecutor extends birdeye.web3.UnimplementedBirdeyeService {
  async getTokenHolders(
    call: grpc.ServerUnaryCall<
      birdeye.web3.GetTokenHoldersRequest,
      birdeye.web3.GetTokenHoldersResponse
    >,
    callback: grpc.sendUnaryData<birdeye.web3.GetTokenHoldersResponse>,
  ): Promise<void> {
    const { chain, tokenAddress, tokenTicker, limit, offset } = call.request.toObject();
    const result = await getTokenHoldersAction({
      chain: chain!,
      tokenAddress,
      tokenTicker,
      limit,
      offset,
    });
    const response = birdeye.web3.GetTokenHoldersResponse.fromObject({ ...result });
    callback(null, response);
  }

  async getTokenInfo(
    call: grpc.ServerUnaryCall<birdeye.web3.GetTokenInfoRequest, birdeye.web3.GetTokenInfoResponse>,
    callback: grpc.sendUnaryData<birdeye.web3.GetTokenInfoResponse>,
  ): Promise<void> {
    const { chain, tokenAddress, tokenTicker } = call.request.toObject();
    const result = await getTokenInfoAction({
      chain: chain!,
      tokenAddress,
      tokenTicker,
    });
    const response = birdeye.web3.GetTokenInfoResponse.fromObject({ ...result });
    callback(null, response);
  }

  async getTokenTraders(
    call: grpc.ServerUnaryCall<
      birdeye.web3.GetTokenTradersRequest,
      birdeye.web3.GetTokenTradersResponse
    >,
    callback: grpc.sendUnaryData<birdeye.web3.GetTokenTradersResponse>,
  ): Promise<void> {
    const { chain, tokenAddress, tokenTicker, timeFrame, offset, limit, sortBy, sortType } =
      call.request.toObject();
    const result = await getTokenTradersAction({
      chain: chain!,
      tokenAddress,
      tokenTicker,
      limit,
      offset,
      sortBy,
      sortType,
      timeFrame,
    });
    const response = birdeye.web3.GetTokenTradersResponse.fromObject({ ...result });
    callback(null, response);
  }

  async getTokenTrades(
    call: grpc.ServerUnaryCall<
      birdeye.web3.GetTokenTradesRequest,
      birdeye.web3.GetTokenTradesResponse
    >,
    callback: grpc.sendUnaryData<birdeye.web3.GetTokenTradesResponse>,
  ): Promise<void> {
    const { chain, tokenAddress, tokenTicker, offset, limit, txType, sortType } =
      call.request.toObject();
    const result = await getTokenTradesAction({
      chain: chain!,
      tokenAddress,
      tokenTicker,
      limit,
      offset,
      sortType,
      txType,
    });
    const response = birdeye.web3.GetTokenTradesResponse.fromObject({ ...result });
    callback(null, response);
  }

  async getTokenOHLCV(
    call: grpc.ServerUnaryCall<
      birdeye.web3.GetTokenOHLCVRequest,
      birdeye.web3.GetTokenOHLCVResponse
    >,
    callback: grpc.sendUnaryData<birdeye.web3.GetTokenOHLCVResponse>,
  ): Promise<void> {
    const { chain, tokenAddress, tokenTicker, intervalType, currency, timeFrom, timeTo } =
      call.request.toObject();
    const result = await getTokenOHLCVAction({
      chain: chain!,
      tokenAddress: tokenAddress,
      tokenTicker: tokenTicker!,
      intervalType: intervalType!,
      currency: currency!,
      timeFrom: timeFrom!,
      timeTo: timeTo!,
    });
    const response = birdeye.web3.GetTokenOHLCVResponse.fromObject({ ...result });
    callback(null, response);
  }
  async getTrendingTokens(
    call: grpc.ServerUnaryCall<
      birdeye.web3.GetTrendingTokensRequest,
      birdeye.web3.GetTrendingTokensResponse
    >,
    callback: grpc.sendUnaryData<birdeye.web3.GetTrendingTokensResponse>,
  ): Promise<void> {
    const { sortBy, sortType, offset, limit, chain } = call.request.toObject();
    const result = await getTrendingTokensAction({ sortBy, sortType, offset, limit, chain });
    const response = birdeye.web3.GetTrendingTokensResponse.fromObject({ ...result });
    callback(null, response);
  }
  async getWalletBalance(
    call: grpc.ServerUnaryCall<
      birdeye.web3.GetWalletBalanceRequest,
      birdeye.web3.GetWalletBalanceResponse
    >,
    callback: grpc.sendUnaryData<birdeye.web3.GetWalletBalanceResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();
    const result = await getWalletBalanceAction({ userId: userId! });
    const response = birdeye.web3.GetWalletBalanceResponse.fromObject({ ...result });
    callback(null, response);
  }
}
