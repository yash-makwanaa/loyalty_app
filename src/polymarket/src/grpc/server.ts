import * as grpc from '@grpc/grpc-js';
import connectDB from '../database';
import { PolymarketExecutor } from './executors';
import { polymarket } from './build';
import { authInterceptor } from './interceptors';

const port = 3151;
connectDB();

const server = new grpc.Server({ interceptors: [authInterceptor] });

server.addService(
  polymarket.polymarket.UnimplementedPolymarketService.definition,
  new PolymarketExecutor(),
);

server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), () => {
  console.log(`GRPC Server is running on port ${port}`);
});
