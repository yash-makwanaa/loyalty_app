import { createFeature, createReducer, on } from '@ngrx/store';
import { initialState } from 'src/app/shared/+state/states/app.state';
import { registerSuccess } from './user.actions';

const tokenReducer = createReducer(
  initialState.token,
  on(registerSuccess, (_state, value) => {
    return value.token;
  }),
);

const tokenFeatureName = 'token';
export const tokenFeature = createFeature({
  name: tokenFeatureName,
  reducer: tokenReducer,
});
