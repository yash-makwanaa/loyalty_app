import { createFeature, createReducer, on } from '@ngrx/store';
import {
  deactivateAccountSuccess,
  deleteTaskFailure,
  deleteTaskSuccess,
  getPlatformDataSuccess,
  getPlatformsDataSuccess,
  getRemindersSuccess,
  getTodoItemsSuccess,
  getTodosSuccess,
  loadTasks,
  loadTasksFailure,
  loadTasksSuccess,
  removeReminderSuccess,
  removeTodoSuccess,
  setUpAccountInProcess,
  setUpAccountSuccess,
  verifyCodeSuccess,
} from './data.actions';
import { Category, Platform, PlatformDetails, Record } from 'src/app/core/interfaces/platform';
import { getInsightsSuccess } from '../../ai/state/insights.actions';
import { Reminder, Task, Todo } from 'src/app/core/interfaces/user';

export interface DataState {
  categories: Category[];
  platformViews: { [id: string]: PlatformDetails };
  records: Record[];
  reminders: Reminder[];
  todos: Todo[];
  tasks: Task[];
  error: Error | null;
}

const initialState: DataState = {
  categories: [],
  records: [],
  platformViews: {},
  reminders: [],
  todos: [],
  tasks: [],
  error: null,
};

const dataReducer = createReducer(
  initialState,
  on(getPlatformsDataSuccess, (state, value) => {
    var cachedCategories = state.categories;
    var categories: Category[] = [];

    value.categories.forEach((categoryValue, index) => {
      var cachedCategory = cachedCategories[index];
      var category: Category = {};
      category.display_name = categoryValue.display_name;
      category.icon = categoryValue.icon;
      category.order = categoryValue.order;
      category.platforms = [];

      categoryValue.platforms?.forEach((platformValue, i) => {
        var cachedPlatform = cachedCategory?.platforms?.[i];
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          is_active: platformValue.is_active,
          states: platformValue.states,
          has_insights: platformValue.has_insights,
        };
        const platformState = value.user_info.connections?.[platformValue.platform_key];
        if (platformState) {
          if (cachedPlatform?.last_updated) {
            const cachedLastUpdatedDate = new Date(cachedPlatform.last_updated);
            const lastUpdateDate = platformState.last_updated
              ? new Date(platformState.last_updated)
              : new Date();
            if (cachedLastUpdatedDate > lastUpdateDate) {
              platform.last_updated = cachedLastUpdatedDate.toISOString();
              platform.connection_state = cachedPlatform.connection_state;
            } else {
              const displayName = platformValue.states?.[platformState.state];
              platform.last_updated = platformState.last_updated;
              if (displayName) {
                platform.connection_state = { key: platformState.state, value: displayName };
              }
            }
          } else {
            const displayName = platformValue.states?.[platformState.state];
            platform.last_updated = platformState.last_updated;
            if (displayName) {
              platform.connection_state = { key: platformState.state, value: displayName };
            }
          }
        }

        category.platforms?.push(platform);
      });

      categories.push(category);
    });
    return { ...state, categories };
  }),
  on(setUpAccountInProcess, (state, value) => {
    var categories: Category[] = [];
    const platformKey = value.platform.platform_key;

    state.categories.forEach((categoryValue) => {
      var category: Category = {};
      category.display_name = categoryValue.display_name;
      category.icon = categoryValue.icon;
      category.order = categoryValue.order;
      category.platforms = [];

      categoryValue.platforms?.forEach((platformValue) => {
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          last_updated: platformValue.last_updated,
          is_active: platformValue.is_active,
          states: platformValue.states,
        };
        if (platformValue.platform_key == platformKey) {
          const stateKey = 'in_process';
          const displayName = platformValue.states?.[stateKey];
          const currentTime = new Date();
          platform.last_updated = currentTime.toISOString();
          if (displayName) {
            platform.connection_state = { key: stateKey, value: displayName };
          }
        }
        category.platforms?.push(platform);
      });

      categories.push(category);
    });
    return { ...state, categories };
  }),
  on(setUpAccountSuccess, (state, value) => {
    var categories: Category[] = [];
    const platformKey = value.platform.platform_key;

    state.categories.forEach((categoryValue) => {
      var category: Category = {};
      category.display_name = categoryValue.display_name;
      category.icon = categoryValue.icon;
      category.order = categoryValue.order;
      category.platforms = [];

      categoryValue.platforms?.forEach((platformValue) => {
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          last_updated: platformValue.last_updated,
          is_active: platformValue.is_active,
          states: platformValue.states,
        };
        if (platformValue.platform_key == platformKey) {
          const stateKey = 'view';
          const displayName = platformValue.states?.[stateKey];
          const currentTime = new Date();
          platform.last_updated = currentTime.toISOString();
          if (displayName) {
            platform.connection_state = { key: stateKey, value: displayName };
          }
        }
        category.platforms?.push(platform);
      });

      categories.push(category);
    });
    return { ...state, categories };
  }),
  on(verifyCodeSuccess, (state, value) => {
    var categories: Category[] = [];
    const platformKey = value.platform.platform_key;

    state.categories.forEach((categoryValue) => {
      var category: Category = {};
      category.display_name = categoryValue.display_name;
      category.icon = categoryValue.icon;
      category.order = categoryValue.order;
      category.platforms = [];

      categoryValue.platforms?.forEach((platformValue) => {
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          last_updated: platformValue.last_updated,
          is_active: platformValue.is_active,
          states: platformValue.states,
        };
        if (platformValue.platform_key == platformKey) {
          const stateKey = 'view';
          const displayName = platformValue.states?.[stateKey];
          const currentTime = new Date();
          platform.last_updated = currentTime.toISOString();
          if (displayName) {
            platform.connection_state = { key: stateKey, value: displayName };
          }
        }
        category.platforms?.push(platform);
      });

      categories.push(category);
    });
    return { ...state, categories };
  }),
  on(deactivateAccountSuccess, (state, value) => {
    var categories: Category[] = [];
    const platformKey = value.platform.platform_key;

    state.categories.forEach((categoryValue) => {
      var category: Category = {};
      category.display_name = categoryValue.display_name;
      category.icon = categoryValue.icon;
      category.order = categoryValue.order;
      category.platforms = [];

      categoryValue.platforms?.forEach((platformValue) => {
        var platform: Platform = {
          background_color: platformValue.background_color,
          icon: platformValue.icon,
          bonus_points: platformValue.bonus_points,
          active_bonus: platformValue.active_bonus,
          connection_type: platformValue.connection_type,
          description: platformValue.description,
          data_page_description: platformValue.data_page_description,
          display_name: platformValue.display_name,
          order: platformValue.order,
          platform_key: platformValue.platform_key,
          template_variables: platformValue.template_variables,
          connection_state: platformValue.connection_state,
          last_updated: platformValue.last_updated,
          is_active: platformValue.is_active,
          states: platformValue.states,
        };
        if (platformValue.platform_key == platformKey) {
          const stateKey = 'action';
          const displayName = platformValue.states?.[stateKey];
          const currentTime = new Date();
          platform.last_updated = currentTime.toISOString();
          if (displayName) {
            platform.connection_state = { key: stateKey, value: displayName };
          }
        }
        category.platforms?.push(platform);
      });

      categories.push(category);
    });
    return { ...state, categories };
  }),
  on(getPlatformDataSuccess, (state, value) => {
    var newState = { ...state };
    newState.platformViews = { ...state.platformViews };
    if (
      value.platformDetails?.timer?.last_sync === undefined ||
      new Date(value.platformDetails?.timer?.last_sync) <= new Date()
    ) {
      newState.platformViews[value.platformKey] = value.platformDetails;
    }
    return newState;
  }),
  on(getInsightsSuccess, (state, value) => {
    var categories: Category[] = [];

    state.categories.forEach((categoryValue) => {
      var platforms: Platform[] = [];
      categoryValue.platforms?.forEach((platformValue) => {
        var platform: Platform = { ...platformValue };
        if (platformValue.platform_key === value.platform) {
          platform.insights = value.insights;
        }

        platforms?.push(platform);
      });
      var category: Category = { ...categoryValue, platforms: platforms };

      categories.push(category);
    });
    return { ...state, categories };
  }),
  on(getRemindersSuccess, (state, value) => {
    return { ...state, reminders: value.reminders };
  }),
  on(removeReminderSuccess, (state, value) => {
    const reminders = state.reminders.filter((reminder) => reminder.id !== value.reminder.id);
    return { ...state, reminders: reminders };
  }),
  on(getTodosSuccess, (state, value) => {
    return { ...state, todos: value.todos };
  }),
  on(getTodosSuccess, (state, value) => {
    return { ...state, todos: value.todos };
  }),
  on(getTodoItemsSuccess, (state, value) => {
    const todos = state.todos.map((todo) =>
      todo.id === value.id ? { ...todo, items: value.items } : todo,
    );
    return { ...state, todos: todos };
  }),
  on(removeTodoSuccess, (state, value) => {
    const todos = state.todos.map((todo) =>
      todo.id === value.todo.id
        ? {
            ...todo,
            items: todo.items?.map((item) =>
              item.id === value.item.id ? { ...item, checked: true } : item,
            ),
          }
        : todo,
    );
    return { ...state, todos: todos };
  }),

  on(loadTasksSuccess, (state) => {
    return {
      ...state,
    };
  }),
  on(loadTasksSuccess, (state, value) => {
    return {
      ...state,
      tasks: value.tasks,
    };
  }),

  on(loadTasksFailure, (state, { error }) => {
    return {
      ...state,
      error: error,
    };
  }),

  on(deleteTaskSuccess, (state, { taskId }) => {
    return {
      ...state,
      tasks: state.tasks.filter((task) => task.id !== taskId),
      error: null,
    };
  }),

  on(deleteTaskFailure, (state, { error }) => {
    return {
      ...state,
      error: error,
    };
  }),
);

const dataFeatureName = 'data';

export const dataFeature = createFeature({
  name: dataFeatureName,
  reducer: dataReducer,
});
