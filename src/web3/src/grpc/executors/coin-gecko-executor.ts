import * as grpc from '@grpc/grpc-js';
import { coinGecko } from '../build';
import { getTokenPriceAction } from '../../actions';

export class CoinGeckoExecutor extends coinGecko.web3.UnimplementedCoinGeckoService {
  async getTokenPrice(call: grpc.ServerUnaryCall<coinGecko.web3.GetTokenPriceRequest, coinGecko.web3.GetTokenPriceResponse>, callback: grpc.sendUnaryData<coinGecko.web3.GetTokenPriceResponse>): Promise<void> {
    const { tokenTicker } = call.request.toObject();
    const result = await getTokenPriceAction({ tokenTicker: tokenTicker! });
    const response = coinGecko.web3.GetTokenPriceResponse.fromObject({ ...result });
    callback(null, response);;
  }
}
