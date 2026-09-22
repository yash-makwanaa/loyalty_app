import { logger } from '@cashoco/shared';
import { Client } from '@langchain/langgraph-sdk';

export abstract class BaseDispatcher<T> {
  protected assistantId = process.env.LANGGRAPH_ASSISTANT_ID!;

  protected getAuthToken = async (
    userId: string,
    userInfo: {
      phone_number: string;
      country_code: string;
      timezone: string;
      device_id: string;
    },
  ) => {
    {
      const url = `${process.env.KUBE_AUTH_SERVICE}${process.env.AUTH_INTERNAL_TOKEN_PATH}`;
      const headers = {
        'X-Internal-Secret': process.env.INTERNAL_SERVICE_SECRET_KEY!,
        'Content-Type': 'application/json',
      };
      const body = JSON.stringify({
        user_id: userId,
        ...userInfo,
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: body,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      return await response.json();
    }
  };
  protected getLGClient(accessToken: string) {
    return new Client({
      apiUrl: process.env.LANGGRAPH_API_URL!,
      defaultHeaders: { Authorization: `Bearer ${accessToken}` },
    });
  }
  protected async threadRun(
    userInput: string,
    threadId: string,
    langgraphClient: Client,
  ): Promise<boolean> {
    const messages = [{ type: 'human', content: userInput }];
    const streamResponse = langgraphClient.runs.stream(threadId, this.assistantId, {
      input: { messages },
      streamMode: 'updates',
      streamSubgraphs: true,
    });
    let success = false;
    for await (const message of streamResponse) {
      if (Object.keys(message.data).includes('tools')) {
        const messages = (message.data as any).tools.messages;
        const lastMessage = messages[messages.length - 1];
        success = JSON.parse(lastMessage.content).success;
        if (messages.length > 1) {
          logger.info(JSON.stringify(messages, null, 2));
        }
      }
    }
    return success;
  }

  abstract execute(params: T): Promise<void>;
}
