import { AppState } from 'src/app/shared/+state/states/app.state';

export const selectToken = (state: AppState) => state.token;
export const selectUser = (state: AppState) => state.user;