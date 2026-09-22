import { logger } from '@cashoco/shared';
import { IUserToDo, UserToDo } from '../../models';
import { LLMResponse } from '../../utils/interfaces';

interface MarkItemCompletedParams {
  id: string;
}

interface MarkItemCompletedResult {
  id: string;
  userId: string;
  parentId?: string;
  name: string;
  checked: boolean;
}

export async function markItemCompletedAction(params: MarkItemCompletedParams) {
  const { id } = params;
  try {
    logger.info(`Marking item ${id} completed`);
    const filter = { id: id };
    const update: any = { checked: true };
    const options: any = {
      new: true,
    };
    const userTodo: IUserToDo = await UserToDo.findOneAndUpdate(filter, update, options).lean();
    const response: LLMResponse<MarkItemCompletedResult, MarkItemCompletedParams> = {
      success: true,
      result: userTodo,
      args: params,
    };
    return response;
  } catch (error: any) {
    const errorMessage = error.message || String(error);
    logger.error(`Error in tool call markListCompleted: ${errorMessage}`);
    const response: LLMResponse<MarkItemCompletedResult, MarkItemCompletedParams> = {
      success: false,
      error: errorMessage,
      args: params,
    };
    return response;
  }
}
