import { Request, Response } from 'express';
import { IUserToDo, UserToDo } from '../../models';
import { CONSTANTS } from '../../utils/constants';

export const getTopNodes = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const topNodes: IUserToDo[] = await UserToDo.find(
    { userId: userId, parentId: null, name: { $nin: [CONSTANTS.CRYPTO_LIST] } },
    { _id: 0, id: 1, name: 1, checked: 1 },
  );
  res.json(topNodes).status(200);
};
export const getChildNodes = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const listId = req.params.id;
  const childNodes: IUserToDo[] = await UserToDo.find(
    { userId: userId, parentId: listId },
    { _id: 0, id: 1, name: 1, checked: 1 },
  );
  res.json(childNodes).status(200);
};

export const updateTodoItem = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const nodeId = req.params.id;
  const filter = { id: nodeId };
  const update = { checked: true };
  const options = {
    new: true,
  };
  const list = await UserToDo.findOneAndUpdate(filter, update, options);
  res.json(list).status(200);
};
