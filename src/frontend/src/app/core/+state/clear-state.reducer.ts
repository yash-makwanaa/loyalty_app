import { Action, ActionReducer } from '@ngrx/store';
import { logout } from './clear-state.actions';

export function clearStateMetaReducer<AppState extends {}>(
  reducer: ActionReducer<AppState>,
): ActionReducer<AppState> {
  return function (state, action) {
    if (action.type === logout.type) {
      state = undefined;
    }
    return reducer(state, action);
  };
}
