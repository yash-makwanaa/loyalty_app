import * as grpc from '@grpc/grpc-js';
import connectDB from '../database';
import { ToDoExecutor, ReminderExecutor } from './executors';
import { todo, reminder, alert } from './build';
import { authInterceptor } from './interceptors';
import { AlertExecutor } from './executors/alert-executor';
import '../kafka/events'

const port = 3121;

connectDB();

const server = new grpc.Server({ interceptors: [authInterceptor] });

server.addService(todo.taskhub.UnimplementedToDoService.definition, new ToDoExecutor());

server.addService(reminder.taskhub.UnimplementedReminderService.definition, new ReminderExecutor());

server.addService(alert.taskhub.UnimplementedAlertService.definition, new AlertExecutor());

server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), () => {
  console.log(`GRPC Server is running on port ${port}`);
});
