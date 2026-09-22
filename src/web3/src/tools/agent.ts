import { ChatPromptTemplate } from '@langchain/core/prompts';
import { createOpenAIFunctionsAgent, AgentExecutor } from 'langchain/agents';
import { pull } from 'langchain/hub';
import { ChatOpenAI } from '@langchain/openai';
import { IEvent, KafkaProducer, logger } from '@cashoco/shared';
import {
  GetWalletInfoTool,
  GetTokenReportTool,
  GetTrendingTokensTool,
  GetWalletBalanceTool,
  SwapTokensTool,
  TransferTool,
  GetTokenOHLCVTool,
  GetTokenPriceTool,
  CreateAlertTool,
} from '../tools';
import { RedisChatMessageHistory } from '@langchain/community/stores/message/ioredis';
import { RunnableWithMessageHistory } from '@langchain/core/runnables';
import { SERVICE_NAMESPACE } from '../utils/constants';
import { AblyMessageData, publishMessageToAbly } from '../services';
export class Agent {
  private agentExecutor: AgentExecutor | undefined;
  private static instance: Agent;
  private tools;

  constructor() {
    this.tools = [
      new GetWalletInfoTool(),
      new GetTokenReportTool(),
      new GetTrendingTokensTool(),
      new GetWalletBalanceTool(),
      new SwapTokensTool(),
      new TransferTool(),
      new GetTokenOHLCVTool(),
      new GetTokenPriceTool(),
      new CreateAlertTool(),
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
      sessionId: SERVICE_NAMESPACE.concat(':', sessionId),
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
    const llm = new ChatOpenAI({
      model: 'gpt-4o-mini',
      temperature: 0,
      apiKey: process.env.OPENAI_API_KEY,
    });
    const prompt = await pull<ChatPromptTemplate>('hwchase17/openai-functions-agent');

    const Agent = await createOpenAIFunctionsAgent({
      llm,
      tools: this.tools,
      prompt,
    });

    this.agentExecutor = new AgentExecutor({
      agent: Agent,
      tools: this.tools,
      verbose: false,
      returnIntermediateSteps: true,
    });
  }

  private async invoke(input: string, userId: string, sessionId: string) {
    if (this.agentExecutor) {
      const currentTime = new Date();
      const agentWithChatHistory = new RunnableWithMessageHistory({
        runnable: this.agentExecutor,
        getMessageHistory: (sessionId) => this.getHistoryObject(sessionId),
        inputMessagesKey: 'input',
        outputMessagesKey: 'output',
        historyMessagesKey: 'chat_history',
      });

      const result = await agentWithChatHistory.invoke(
        {
          input: `Current Date referrence:${currentTime.toISOString()}\n \n user message:${input}`,
        },
        {
          configurable: {
            userId: userId,
            sessionId: sessionId,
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
      return result;
    }
  }
  async invokeAndAbly(input: string, userId: string) {
    const result = await this.invoke(input, userId, userId);
    if (result) {
      const messageData: AblyMessageData = {
        userId: userId,
        eventType: 'ASSISTANT',
        data: { messages: [{ role: 'ai', content: result.output }] },
      };
      await publishMessageToAbly(messageData);
    }
  }
  async invokeAndKafka(
    input: string,
    userId: string,
    jobData: {
      userId: string;
      eventType: string;
      topic: string;
      alertId: string;
      trackerId: string;
    },
  ) {
    const kafkaProducer = KafkaProducer.getInstance(process.env.KAFKA_BROKER!.split(','));
    const sessionId = `system:${userId}`;
    const result = await this.invoke(input, userId, sessionId);
    const lastStepObservation =
      result?.intermediateSteps?.[result.intermediateSteps.length - 1]?.observation;

    let lastStepSuccess = false;
    if (lastStepObservation) {
      lastStepSuccess = JSON.parse(lastStepObservation)?.success;
    }
    const kafkaEvent: IEvent= {
      event_type: jobData.eventType,
      data: {
        ...jobData,
        success: lastStepSuccess,
      },
    };
    kafkaProducer.sendMessage(jobData.topic, kafkaEvent);
  }
}
