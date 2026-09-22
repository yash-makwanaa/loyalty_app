import * as grpc from '@grpc/grpc-js';
import {
  todo } from '../build';
import { addToListAction, getToDosAction, markItemCompletedAction } from '../../actions';

export class ToDoExecutor extends todo.taskhub.UnimplementedToDoService {
  async markToDo(
    call: grpc.ServerUnaryCall<todo.taskhub.MarkTodoRequest, todo.taskhub.MarkTodoResponse>,
    callback: grpc.sendUnaryData<todo.taskhub.MarkTodoResponse>,
  ): Promise<void> {
    const { id } = call.request.toObject();
    const result = await markItemCompletedAction({ id: id! });
    const response = todo.taskhub.MarkTodoResponse.fromObject({ ...result });
    callback(null, response);
  }

  async getToDos(
    call: grpc.ServerUnaryCall<todo.taskhub.GetToDosRequest, todo.taskhub.GetToDosResponse>,
    callback: grpc.sendUnaryData<todo.taskhub.GetToDosResponse>,
  ): Promise<void> {
    const { userId } = call.request.toObject();
    const result = await getToDosAction({ userId: userId! });
    const response = todo.taskhub.GetToDosResponse.fromObject({ ...result });
    callback(null, response);
  }

  async addToDo(
    call: grpc.ServerUnaryCall<todo.taskhub.AddToDoRequest, todo.taskhub.AddToDoResponse>,
    callback: grpc.sendUnaryData<todo.taskhub.AddToDoResponse>,
  ): Promise<void> {
    const { name, items, userId } = call.request.toObject();
    const result = await addToListAction({
      name: name!,
      items: items!,
      userId: userId!,
    });
    const response = todo.taskhub.AddToDoResponse.fromObject({ ...result });
    callback(null, response);
  }
}
