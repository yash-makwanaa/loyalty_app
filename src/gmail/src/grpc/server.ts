import * as grpc from '@grpc/grpc-js';
import connectDB from '../database';

import { authInterceptor } from './interceptors';
import { calendar, mail } from './build';
import { CalendarExecutor, MailExecutor } from './executors';

const port = 3011;

connectDB();

const server = new grpc.Server({ interceptors: [authInterceptor] });

server.addService(mail.gmail.UnimplementedMailService.definition, new MailExecutor());

server.addService(calendar.gmail.UnimplementedCalendarService.definition, new CalendarExecutor());

server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), () => {
  console.log(`GRPC Server is running on port ${port}`);
});
