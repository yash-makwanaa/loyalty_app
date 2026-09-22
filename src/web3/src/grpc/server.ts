import * as grpc from '@grpc/grpc-js';
import connectDB from '../database';
import {
  BirdeyeExecutor,
  CoinGeckoExecutor,
  // SendAIFunExecutor,
  WalletExecutor,
  RugcheckExecutor,
  LifiExecutor,
  ZapperExecutor,
} from './executors';
import { birdeye, coinGecko, lifi, rugcheck, wallet, zapper } from './build';
import { authInterceptor } from './interceptors';

const port = 3111;
connectDB();

const server = new grpc.Server({ interceptors: [authInterceptor] });

// server.addService(sendai.web3.UnimplementedSendAIService.definition, new SendAIFunExecutor());

server.addService(wallet.web3.UnimplementedWalletService.definition, new WalletExecutor());

server.addService(birdeye.web3.UnimplementedBirdeyeService.definition, new BirdeyeExecutor());

server.addService(coinGecko.web3.UnimplementedCoinGeckoService.definition, new CoinGeckoExecutor());

server.addService(rugcheck.web3.UnimplementedRugCheckService.definition, new RugcheckExecutor());

server.addService(lifi.web3.UnimplementedLifiService.definition, new LifiExecutor());

server.addService(zapper.web3.UnimplementedZapperService.definition, new ZapperExecutor());

server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), () => {
  console.log(`GRPC Server is running on port ${port}`);
});
