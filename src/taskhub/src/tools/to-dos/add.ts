import { DynamicStructuredTool } from 'langchain/tools';
import { z } from 'zod';
import { addToListAction } from '../../actions';
import { CONSTANTS } from '../../utils/constants';

export class AddToListTool extends DynamicStructuredTool {
  constructor() {
    super({
      name: 'addToList',
      description: 'Create a todo list or add items to an existing list for the user.',
      schema: z.object({
        name: z
          .string()
          .describe(
            `The name of the list, if no list name provived use ${CONSTANTS.DEFAULT_LIST} just for this function.`,
          ),
        items: z.array(z.string()).describe('items for the list.'),
      }),
      func: async ({ name, items }: { name: string; items: string[] },
        callbackManager: any,
        config: any,
      ) => {
        const userId  = config?.metadata?.userId;;
        return JSON.stringify(await addToListAction({ name, items, userId }));
      },
    });
  }
}
