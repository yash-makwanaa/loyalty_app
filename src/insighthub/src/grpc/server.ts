import * as grpc from '@grpc/grpc-js';
import connectDB from '../database';
import { authInterceptor } from './interceptors';
import '../kafka/events';
import { insight, whaleAlert } from './build';
import { InsightExecutor, WhaleAlertExecutor } from './executors';

const port = 3141;

connectDB();

const server = new grpc.Server({ interceptors: [authInterceptor] });

server.addService(insight.insighthub.UnimplementedInsightService.definition, new InsightExecutor());

server.addService(whaleAlert.insighthub.UnimplementedWhaleAlertService.definition, new WhaleAlertExecutor());

server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), () => {
  console.log(`GRPC Server is running on port ${port}`);
});
