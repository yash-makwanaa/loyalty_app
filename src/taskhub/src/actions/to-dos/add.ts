import { logger } from '@cashoco/shared';
import { IUserToDo, UserToDo } from '../../models';
import { LLMResponse } from '../../utils/interfaces';

interface AddToListParams {
  name: string;
  items: string[];
  userId: string;
}

export async function addToListAction(params: AddToListParams) {
  const { name, items, userId } = params;
  try {
    logger.info(`Adding items:${items}, to list ${name}  `);
    const filter = { userId: userId, name: name, parentId: null };
    const options = {
      upsert: true,
      new: true,
    };
    const parentTodo: IUserToDo | null = await UserToDo.findOneAndUpdate(filter, {}, options);
    const bulkOps = items.map((item) => ({
      updateOne: {
        filter: { userId: userId, name: item, parentId: parentTodo!.id },
        update: {},
        upsert: true,
      },
    }));
    if (bulkOps.length > 0) {
      await UserToDo.bulkWrite(bulkOps);
    }
    const response: LLMResponse<string, AddToListParams> = {
      success: true,
      result: 'Items added successfully',
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call addToList: ${errorMessage}`);
    const response: LLMResponse<string, AddToListParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
