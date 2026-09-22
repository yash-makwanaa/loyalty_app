import { createAction, props } from '@ngrx/store';
import { WhaleAlert } from '../services/whale-alerts.service';

export const getWhaleTxSuccess = createAction(
  '[GET_WHALE_TX_SUCCESS] Get Whale Tx Success',
  props<{ messages: WhaleAlert[] }>(),
);

export const getAblyWhaleTxSuccess = createAction(
  '[GET_ABLY_WHALE_TX_SUCCESS] Get Ably Whale Tx Success',
  props<{ messages: WhaleAlert[] }>(),
);
