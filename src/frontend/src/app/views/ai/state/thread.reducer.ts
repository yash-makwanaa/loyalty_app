import { createFeature, createReducer, on } from '@ngrx/store';
import { ChatMessage, LangEvent, ToolCall } from 'src/app/core/interfaces/user';
import {
  addChatMessage,
  createThreadSuccess,
  deleteThreadSuccess,
  getThreadHistorySuccess,
  getThreadsSuccess,
  upsertMessage,
} from './thread.actions';
import { Thread } from '@langchain/langgraph-sdk';
import { v4 as uuidv4 } from 'uuid';

export interface threadState {
  [threadId: string]: {
    messages: ChatMessage[];
    thread: LangThread;
  };
}

export interface LangThread extends Thread {
  isSystemThread?: boolean;
}

const initialState: threadState = {};

const threadReducer = createReducer(
  initialState,
  on(createThreadSuccess, (state, value) => {
    return {
      ...state,
      [value.thread.thread_id]: {
        thread: value.thread,
        messages: [],
      },
    };
  }),
  on(getThreadsSuccess, (state, value) => {
    const threadsMap = value.threads.reduce((acc: threadState, thread) => {
      let messages: ChatMessage[] = [];
      if ((thread.values as any)?.messages) {
        messages = parseMessages((thread.values as any).messages ?? []);
      }

      acc[thread.thread_id] = {
        messages: messages,
        thread: {
          ...thread,
          isSystemThread: thread.thread_id === value.userId,
        },
      };
      return acc;
    }, {});

    // Default  system thread
    if (!threadsMap[value.userId]) {
      const now = new Date().toISOString();
      const messageId = uuidv4();
      const defaultMessage: ChatMessage = {
        content: 'Scheduled tasks',
        id: messageId,
        name: 'system',
        type: 'ai',
        tool_calls: [],
      };

      threadsMap[value.userId] = {
        messages: [defaultMessage],
        thread: {
          thread_id: value.userId,
          created_at: now,
          updated_at: now,
          isSystemThread: true,
          metadata: {},
          status: 'idle',
          interrupts: {},
          values: [],
        },
      };
    }

    return threadsMap;
  }),

  on(getThreadHistorySuccess, (state, value) => {
    const messages: ChatMessage[] = parseMessages(value.messages);

    return {
      ...state,
      [value.threadId]: {
        ...state[value.threadId],
        messages: messages,
      },
    };
  }),
  on(upsertMessage, (state, value) => {
    const hasMessage = state?.[value.threadId].messages.some(
      (x) => x.id === value.message.message_id,
    );

    let updatedMessages: ChatMessage[] = [];
    if (hasMessage) {
      updatedMessages = state?.[value.threadId].messages.map((message) => {
        if (message.id === value.message.message_id) {
          let toolCall: ToolCall;
          try {
            toolCall = JSON.parse(value.message.content);
            toolCall.error = toolCall.error ?? null; 
            if (Array.isArray(toolCall.result)) {
              const items = toolCall.result.map((item, index) => {
                return {
                  ...item,
                  id: toolCall.id + '_' + index,
                };
              });
              toolCall.result = items;
            }
            toolCall.name = value.message.name ?? '';
            toolCall.id = value.message.id;
            return {
              ...message,
              tool_calls: [...(message.tool_calls ?? []), toolCall],
            };
          } catch (e) {
            return {
              ...message,
              content: value.message.content,
            };
          }
        }
        return message;
      });
    } else {
      let toolCall: ToolCall;
      try {
        toolCall = JSON.parse(value.message.content);
        toolCall.error = toolCall.error ?? null; 
        toolCall.name = value.message.name ?? '';
        toolCall.id = value.message.id;
        if (Array.isArray(toolCall.result)) {
          const items = toolCall.result.map((item, index) => {
            return {
              ...item,
              id: toolCall.id + '_' + index,
            };
          });
          toolCall.result = items;
        }

        let chatMessage: ChatMessage = {
          type: 'ai',
          id: value.message.message_id,
          tool_calls: [toolCall],
          content: value.message.content,
        };

        updatedMessages = [...state?.[value.threadId].messages, chatMessage];
      } catch (e) {
        let chatMessage: ChatMessage = {
          type: 'ai',
          id: value.message.message_id,
          tool_calls: [],
          content: value.message.content,
        };

        updatedMessages = [...state?.[value.threadId].messages, chatMessage];
      }
    }

    const updatedThread = {
      ...state[value.threadId],
      messages: updatedMessages,
    };

    return {
      ...state,
      [value.threadId]: updatedThread,
    };
  }),
  on(addChatMessage, (state, value) => {
    const updatedThread = {
      ...state[value.threadId],
      messages: [...state[value.threadId].messages, value.message],
    };
    return {
      ...state,
      [value.threadId]: updatedThread,
    };
  }),

  on(deleteThreadSuccess, (state, { threadId }) => {
    const updatedState = { ...state };
    delete updatedState[threadId];
    return updatedState;
  }),
);

const threadFeatureName = 'thread';
const parseMessages = (messages: ChatMessage[]) => {
  const chatMessages: ChatMessage[] = messages.map((message) => {
    if (message.name && message.content) {
      try {
        const toolCall: ToolCall = JSON.parse(message.content);
        toolCall.name = message.name;

        return {
          ...message,
          tool_calls: [...(message.tool_calls ?? []), toolCall],
        };
      } catch (e) {
        return {
          id: message.id,
          type: message.type,
          content: message.content,
          name: message.name,
        };
      }
    }
    return {
      id: message.id,
      type: message.type,
      content: message.content,
    };
  });
  return chatMessages;
};
export const threadFeature = createFeature({
  name: threadFeatureName,
  reducer: threadReducer,
});
