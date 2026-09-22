import * as grpc from '@grpc/grpc-js';
import { NotificationExecutor } from './executors';
import { notificationModule } from './build';
import { authInterceptor } from './interceptors';

const port = 3131;

const server = new grpc.Server({ interceptors: [authInterceptor] });

server.addService(
  notificationModule.notification.UnimplementedNotificationService.definition,
  new NotificationExecutor(),
);

server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), () => {
  console.log(`GRPC Server is running on port ${port}`);
});
