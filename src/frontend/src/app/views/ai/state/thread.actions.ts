import { Thread } from '@langchain/langgraph-sdk';
import { createAction, props } from '@ngrx/store';
import { AITaskCard, ChatMessage, LangEvent } from 'src/app/core/interfaces/user';

export const createThread = createAction(
  '[CREATE_THREAD] Create Thread',
  props<{ message: LangEvent; agentDetails?: AITaskCard }>(),
);
export const createThreadSuccess = createAction(
  '[CREATE_THREAD_SUCCESS] Create Thread Success',
  props<{ thread: Thread; message: LangEvent; agentDetails?: AITaskCard }>(),
);
export const createThreadFailed = createAction(
  '[CREATE_THREAD_FAILED] Create Thread Failed',
  props<{ error: Error }>(),
);

export const runThread = createAction(
  '[RUN_THREAD] Run Thread',
  props<{ threadId: string; message: string }>(),
);
export const runThreadSuccess = createAction(
  '[RUN_THREAD_SUCCESS] Run Thread Success',
  props<{ thread: Thread; message: LangEvent }>(),
);
export const runThreadFailed = createAction(
  '[RUN_THREAD_FAILED] Run Thread Failed',
  props<{ error: Error }>(),
);

export const getThreads = createAction('[GET_THREADS] Get Threads', props<{ userId: string }>());
export const getThreadsSuccess = createAction(
  '[GET_THREADS_SUCCESS] Get Threads Success',
  props<{ threads: Thread[]; userId: string }>(),
);
export const getThreadsFailed = createAction(
  '[GET_THREADS_FAILED] Get Threads Failed',
  props<{ error: Error }>(),
);

export const getThreadHistory = createAction(
  '[GET_THREAD_HISTORY] Get Thread History',
  props<{ threadId: string }>(),
);
export const getThreadHistorySuccess = createAction(
  '[GET_THREAD_HISTORY_SUCCESS] Get Thread History Success',
  props<{ threadId: string; messages: ChatMessage[] }>(),
);
export const getThreadHistoryFailed = createAction(
  '[GET_THREAD_HISTORY_FAILED] Get Thread History Failed',
  props<{ error: Error }>(),
);

export const upsertMessage = createAction(
  '[UPSERT_USER_MESSAGE] Inserts or Updates Message',
  props<{ threadId: string; message: LangEvent }>(),
);

export const addChatMessage = createAction(
  '[ADD_CHAT_MESSAGE] Adds Chat Message',
  props<{ threadId: string; message: ChatMessage }>(),
);

export const deleteThread = createAction(
  '[DELETE THREAD] Delete Thread',
  props<{ threadId: string }>(),
);

export const deleteThreadSuccess = createAction(
  '[DELETE_THREAD_SUCCESS] Delete Thread Success',
  props<{ threadId: string }>(),
);

export const deleteThreadFailure = createAction(
  '[DELETE_THREAD_FAILURE] Delete Thread Failure',
  props<{ error: Error }>(),
);
