import { logger } from '@cashoco/shared';
import { UserToDo } from '../../models';
import { LLMResponse } from '../../utils/interfaces';
import { CONSTANTS } from '../../utils/constants';

interface GetToDosParams {
  userId: string;
}

interface ToDo {
  id: string;
  listName: string;
  items: {
    id: string;
    name: string;
    parentId: string;
    userId: string;
    checked: boolean;
  }[];
}

export async function getToDosAction(params: GetToDosParams) {
  const { userId } = params;
  try {
    logger.info(`Fetching user Lists for user:${userId}`);
    const result = await UserToDo.aggregate([
      { $match: { userId: userId, parentId: null, name: { $nin: [CONSTANTS.CRYPTO_LIST] } } },
      {
        $lookup: {
          from: 'usertodos',
          localField: 'id',
          foreignField: 'parentId',
          as: 'items',
        },
      },
      {
        $project: {
          _id: 0,
          id: '$id',
          listName: '$name',
          items: 1,
        },
      },
    ]);
    const response: LLMResponse<ToDo[], GetToDosParams> = {
      success: true,
      result: result,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call getUserTodos: ${errorMessage}`);
    const response: LLMResponse<ToDo[], GetToDosParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
