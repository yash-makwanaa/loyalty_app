import { ChatPromptTemplate } from '@langchain/core/prompts';
import { createOpenAIFunctionsAgent, AgentExecutor } from 'langchain/agents';
import { pull } from 'langchain/hub';
import { ChatOpenAI } from '@langchain/openai';
import { RedisChatMessageHistory } from '@langchain/community/stores/message/ioredis';
import { RunnableWithMessageHistory } from '@langchain/core/runnables';
import { logger } from '@cashoco/shared';
import {
  CreateCalendarEventTool,
  GetCalendarEventsTool,
  MarkStarTool,
  ReplyToEmailTool,
  SaveDraftMailTool,
  SendMailTool,
  SummarizeEmailsTool,
} from '../tools';
import { CONSTANTS } from '../utils/constants';
import { AblyMessageData, publishMessageToAbly } from '../services';

export class Agent {
  private agentExecutor: AgentExecutor | undefined;
  private static instance: Agent;
  private tools;
  constructor() {
    this.tools = [
      new CreateCalendarEventTool(),
      new GetCalendarEventsTool(),
      new SendMailTool(),
      new ReplyToEmailTool(),
      new SaveDraftMailTool(),
      new SummarizeEmailsTool(),
      new MarkStarTool(),
    ];
  }

  static async getInstance() {
    if (!this.instance) {
      this.instance = new Agent();
      await this.instance.initialize();
    }
    return this.instance;
  }
  
  private getHistoryObject(sessionId: string) {
    return new RedisChatMessageHistory({
      sessionId: CONSTANTS.PLATFORM_NAME.concat(':', sessionId),
      config: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
      },
    });
  }

  async getHistoryMessages(sessionId: string) {
    return this.getHistoryObject(sessionId).getMessages();
  }

  private async initialize() {
    if (!this.agentExecutor) {
      const llm = new ChatOpenAI({
        model: 'gpt-4o-mini',
        temperature: 0,
        apiKey: process.env.OPENAI_API_KEY,
      });
      const prompt = await pull<ChatPromptTemplate>('hwchase17/openai-functions-agent');

      const gmailAgent = await createOpenAIFunctionsAgent({
        llm,
        tools: this.tools,
        prompt,
      });

      this.agentExecutor = new AgentExecutor({
        agent: gmailAgent,
        tools: this.tools,
        verbose: false,
        returnIntermediateSteps: true,
      });
    }
  }

  async invoke(input: string, userId: string, timezone: string, trackerId: string) {
    if (this.agentExecutor) {
      const currentDate = new Date();
      const agentWithChatHistory = new RunnableWithMessageHistory({
        runnable: this.agentExecutor,
        getMessageHistory: (sessionId) => this.getHistoryObject(sessionId),
        inputMessagesKey: 'input',
        outputMessagesKey: 'output',
        historyMessagesKey: 'chat_history',
      });
      const result = await agentWithChatHistory.invoke(
        {
          input: `Current Date referrence:${currentDate.toISOString()}\n user timezone reference:${timezone} \n user message:${input}`,
        },
        {
          configurable: {
            userId: userId,
            timezone: timezone,
            trackerId: trackerId,
            sessionId: userId,
          },
        },
      );
      result.intermediateSteps?.forEach(
        ({ action, observation }: { action: any; observation: any }) => {
          logger.info(
            JSON.stringify(
              {
                Tool: action.tool,
                ToolInput: action.toolInput,
                ToolOutput: observation,
              },
              null,
              2,
            ),
          );
        },
      );
      const messageData: AblyMessageData = {
        userId: userId,
        eventType: 'ASSISTANT',
        data: {
          messages: [{ role: 'ai', content: result.output }],
        },
      };
      await publishMessageToAbly(messageData);
    }
  }
}
