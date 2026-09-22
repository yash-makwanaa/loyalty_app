import { createFeature, createReducer, on } from '@ngrx/store';
import { AssistantMessage } from 'src/app/core/interfaces/user';
import {
  getHistoryFailure,
  getHistorySuccess,
  sendMessage,
  sendMessageFailed,
  sendMessageSuccess,
} from './chat.actions';

export interface ChatState {
  [serviceName: string]: {
    messages: AssistantMessage[];
    isAssistantResponding: boolean;
    createdAt: string;
    offset?: number;
    limit?: number;
  };
}

const initialState: ChatState = {};

const chatReducer = createReducer(
  initialState,
  on(sendMessage, (state, value) => {
    const date = new Date();
    const currentServiceState = state[value.serviceName] || {
      messages: [],
      isAssistantResponding: false,
    };
    const newMessage: AssistantMessage = { role: value.role, content: value.message };
    return {
      ...state,
      [value.serviceName]: {
        ...currentServiceState,
        messages: [...currentServiceState.messages, newMessage],
        isAssistantResponding: value.role === 'human',
        createdAt: currentServiceState.createdAt
          ? currentServiceState.createdAt
          : date.toISOString(),
      },
    };
  }),
  on(sendMessageSuccess, (state, value) => {
    const currentServiceState = state[value.serviceName] || {
      messages: [],
      isAssistantResponding: false,
    };
    return {
      ...state,
      [value.serviceName]: {
        ...currentServiceState,
        messages: [...currentServiceState.messages, ...value.messages],
        isAssistantResponding: false,
      },
    };
  }),
  on(sendMessageFailed, (state, value) => {
    const currentServiceState = state[value.serviceName] || {
      messages: [],
      isAssistantResponding: false,
    };
    return {
      ...state,
      [value.serviceName]: {
        ...currentServiceState,
        isAssistantResponding: false,
      },
    };
  }),

  //Get History
  on(getHistorySuccess, (state, value) => {
    const currentServiceState = state[value.serviceName];
    const reversedMessages = [...value.messages].reverse();
    const newMessages =
      value.offset === 0
        ? reversedMessages
        : [...reversedMessages, ...currentServiceState.messages];
    return {
      ...state,
      [value.serviceName]: {
        ...currentServiceState,
        messages: newMessages,
        offset: value.offset,
        limit: value.limit,
      },
    };
  }),

  on(getHistoryFailure, (state, { serviceName, error }) => ({
    ...state,
    [serviceName]: {
      ...state[serviceName],
      error,
    },
  })),
);

const chatFeatureName = 'chat';

export const chatFeature = createFeature({
  name: chatFeatureName,
  reducer: chatReducer,
});
