import { createFeature, createReducer, on } from '@ngrx/store';
import { getAblyWhaleTxSuccess, getWhaleTxSuccess } from './whale-tx.actions';
import { WhaleAlert } from '../services/whale-alerts.service';

export interface WhaleTxState {
  whaleAlerts: WhaleAlert[];
}

export const initialWhaleTxState: WhaleTxState = {
  whaleAlerts: [],
};

export const whaleTxReducer = createReducer(
  initialWhaleTxState,
  on(getWhaleTxSuccess, (state, { messages }) => ({
    ...state,
    whaleAlerts: messages,
  })),
  on(getAblyWhaleTxSuccess, (state, { messages }) => ({
    ...state,
    whaleAlerts: [...messages, ...state.whaleAlerts],
  })),
);
const whaleTxFeatureName = 'insight-hub';

export const whaleTxFeature = createFeature({
  name: whaleTxFeatureName,
  reducer: whaleTxReducer,
});
