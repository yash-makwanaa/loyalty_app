import { createAction, props } from '@ngrx/store';
import { Account, Category, Platform, PlatformDetails } from 'src/app/core/interfaces/platform';
import { Reward } from 'src/app/core/interfaces/reward';
import { Item, Reminder, Task, Todo, User } from 'src/app/core/interfaces/user';

export const getProfile = createAction('[GET_PROFILE] Get Profile', props<{ userId: string }>());
export const getProfileSuccess = createAction(
  '[GET_PROFILE_SUCCESS] Get Profile Success',
  props<{ user: User }>(),
);
export const getProfileFailed = createAction(
  '[GET_PROFILE_FAILED] Get Profile Failed',
  props<{ error: Error }>(),
);

export const getPlatformsData = createAction('[GET_PLATFORMS_DATA] Get Platforms Data');
export const getPlatformsDataSuccess = createAction(
  '[GET_PLATFORMS_DATA_SUCCESS] Get Platforms Data Success',
  props<{
    categories: Category[];
    labels: Category[];
    user_info: User;
    login_bonus: number;
  }>(),
);
export const getPlatformsDataFailed = createAction(
  '[GET_PLATFORMS_DATA_FAILED] Get Platforms Data Failed',
  props<{ error: Error }>(),
);

export const getRewards = createAction('[GET_REWARDS] Get Rewards');
export const getRewardsSuccess = createAction(
  '[GET_REWARDS_SUCCESS] Get Rewards Success',
  props<{ reward: Reward }>(),
);
export const getRewardsFailed = createAction(
  '[GET_REWARDS_FAILED] Get Rewards Failed',
  props<{ error: Error }>(),
);

export const claimReward = createAction('[CLAIM_REWARD] Claim Reward');
export const claimRewardSuccess = createAction(
  '[CLAIM_REWARD_SUCCESS] Claim Reward Success',
  props<{ total_rewards: number }>(),
);
export const claimRewardFailed = createAction(
  '[CLAIM_REWARD_FAILED] Claim Reward Failed',
  props<{ error: Error }>(),
);

export const setUpAccount = createAction('[SETUP_ACCOUNT] Setup Account');
export const setUpAccountSuccess = createAction(
  '[SETUP_ACCOUNT_SUCCESS] Setup Account Success',
  props<{ platform: Platform }>(),
);
export const setUpAccountFailed = createAction(
  '[SETUP_ACCOUNT_FAILED] Setup Account Failed',
  props<{ error: Error }>(),
);

export const setUpAccountInProcess = createAction(
  '[SETUP_ACCOUNT_INPROCESS] Setup Account In Process',
  props<{ platform: Platform }>(),
);

export const verifyCode = createAction(
  '[VERIFY_CODE] Verify Code',
  props<{ platform: Platform; queryParameters: string; extraParams?: any }>(),
);
export const verifyCodeSuccess = createAction(
  '[VERIFY_CODE_SUCCESS] Verify Code Success',
  props<{ platform: Platform; account: Account }>(),
);
export const verifyCodeFailed = createAction(
  '[VERIFY_CODE_FAILED] Verify Code Failed',
  props<{ error: Error }>(),
);

export const deactivateAccount = createAction(
  '[DEACTIVATE_ACCOUNT] Deactivate Account',
  props<{ platform: Platform; email: string }>(),
);
export const deactivateAccountSuccess = createAction(
  '[DEACTIVATE_ACCOUNT_SUCCESS] Deactivate Account Success',
  props<{ platform: Platform; account: Account }>(),
);
export const deactivateAccountFailed = createAction(
  '[DEACTIVATE_ACCOUNT_FAILED] Deactivate Account Failed',
  props<{ error: Error }>(),
);

export const getPlatformDetails = createAction(
  '[GET_PLATFORM_DETAILS] Get Platform Details',
  props<{ platform: string }>(),
);
export const getPlatformDataSuccess = createAction(
  '[GET_PLATFORM_DETAILS_SUCCESS] Get Platform Details Success',
  props<{ platformKey: string; platformDetails: PlatformDetails }>(),
);
export const getPlatformDataFailed = createAction(
  '[GET_PLATFORM_DETAILS_FAILED] Get Platform Details Failed',
  props<{ error: Error }>(),
);

export const getReminders = createAction('[GET_REMINDERS] Get Reminders');
export const getRemindersSuccess = createAction(
  '[GET_REMINDERS_SUCCESS] Get Reminders Success',
  props<{ reminders: Reminder[] }>(),
);
export const getRemindersFailed = createAction(
  '[GET_REMINDERS_FAILED] Get Reminders Failed',
  props<{ error: Error }>(),
);

export const removeReminder = createAction(
  '[REMOVE_REMINDER] Remove Reminder',
  props<{ reminder: Reminder }>(),
);
export const removeReminderSuccess = createAction(
  '[REMOVE_REMINDER_SUCCESS] Remove Reminder Success',
  props<{ reminder: Reminder }>(),
);
export const removeReminderFailed = createAction(
  '[REMOVE_REMINDER_FAILED] Remove Reminder Failed',
  props<{ error: Error }>(),
);
export const loadTasks = createAction('[LOAD_TASKS] Load Tasks');

export const loadTasksSuccess = createAction(
  '[LOAD_TASKS_SUCCESS] Load Tasks Success',
  props<{ tasks: Task[] }>(),
);

export const loadTasksFailure = createAction(
  '[LOAD_TASKS_FAILURE] Load Tasks Failure',
  props<{ error: Error }>(),
);

export const deleteTask = createAction('[DELETE_TASK] Delete Task', props<{ taskId: string }>());

export const deleteTaskSuccess = createAction(
  '[DELETE_TASK_SUCCESS] Delete Task Success',
  props<{ taskId: string }>(),
);

export const deleteTaskFailure = createAction(
  '[DELETE_TASK_FAILURE] Delete Task Failure',
  props<{ error: Error }>(),
);

export const getTodos = createAction('[GET_TODOS] Get Todos');
export const getTodosSuccess = createAction(
  '[GET_TODOS_SUCCESS] Get Todos Success',
  props<{ todos: Todo[] }>(),
);
export const getTodosFailed = createAction(
  '[GET_TODOS_FAILED] Get Todos Failed',
  props<{ error: Error }>(),
);

export const getTodoItems = createAction(
  '[GET_TODO_ITEMS] Get Todo Items',
  props<{ id: string }>(),
);
export const getTodoItemsSuccess = createAction(
  '[GET_TODO_ITEMS_SUCCESS] Get Todo Items Success',
  props<{ id: string; items: Item[] }>(),
);
export const getTodoItemsFailed = createAction(
  '[GET_TODO_ITEMS_FAILED] Get Todo Items Failed',
  props<{ error: Error }>(),
);

export const removeTodo = createAction(
  '[REMOVE_TODO] Remove Todo',
  props<{ todo: Todo; item: Item }>(),
);
export const removeTodoSuccess = createAction(
  '[REMOVE_TODO_SUCCESS] Remove Todo Success',
  props<{ todo: Todo; item: Item }>(),
);
export const removeTodoFailed = createAction(
  '[REMOVE_TODO_FAILED] Remove Todo Failed',
  props<{ error: Error }>(),
);

export const dummyAction = createAction('[DUMMY_ACTION] Dummy Action');
