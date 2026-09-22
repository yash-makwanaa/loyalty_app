import { createAction, props } from '@ngrx/store';
import { AssistantMessage } from 'src/app/core/interfaces/user';

export const sendMessage = createAction(
  '[SEND_MESSAGE] Send Message',
  props<{ serviceName: string; role: string; showLoader: boolean; message: string }>(),
);
export const sendMessageSuccess = createAction(
  '[SEND_MESSAGE_SUCCESS] Send Message Success',
  props<{ serviceName: string; messages: AssistantMessage[] }>(),
);
export const sendMessageFailed = createAction(
  '[SEND_MESSAGE_FAILED] Send Message Failed',
  props<{ serviceName: string; error: Error }>(),
);

export const getHistory = createAction(
  '[GET_HISTORY] Get History',
  props<{ serviceName: string; offset: number; limit: number }>(),
);

export const getHistorySuccess = createAction(
  '[GET_HISTORY_SUCCESS] Get History Success',
  props<{ serviceName: string; messages: AssistantMessage[]; offset: number; limit: number }>(),
);

export const getHistoryFailure = createAction(
  '[GET_HISTORY_FAILURE] Get History Failure',
  props<{ serviceName: string; error: Error }>(),
);
