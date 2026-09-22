import { createSelector } from '@ngrx/store';
import { dataFeature } from './data.reducer';
import { Platform } from 'src/app/core/interfaces/platform';
import { DataState } from './data.reducer';

export const selectPlatformDetails = (key: string) =>
  createSelector(dataFeature.selectPlatformViews, (platformsDetails) => platformsDetails[key]);
export const getCategories = createSelector(dataFeature.selectCategories, (categories) => {
  return categories;
});

export const getPlatformByKey = (platformKey?: string) =>
  createSelector(getCategories, (categories) => {
    const allPlatforms: Platform[] = [];
    categories.forEach((category) => {
      category.platforms?.forEach((platform) => {
        allPlatforms.push(platform);
      });
    });
    return allPlatforms.find((platform) => platform.platform_key == platformKey);
  });

export const getAllPlatforms = createSelector(getCategories, (categories) => {
  const allPlatforms: Platform[] = [];
  categories.forEach((category) => {
    category.platforms?.forEach((platform) => {
      allPlatforms.push(platform);
    });
  });
  return allPlatforms;
});

export const selectReminders = createSelector(dataFeature.selectReminders, (reminders) => {
  return reminders;
});

export const selectTodos = createSelector(dataFeature.selectTodos, (todos) => {
  return todos.filter((todo) => !todo.checked);
});

export const selectTodoItems = (id: string) =>
  createSelector(dataFeature.selectTodos, (todos) => {
    const todo = todos.find((todo) => todo.id === id);
    const items = todo?.items?.filter((item) => !item.checked);
    return items || [];
  });

export const selectAllTasks = createSelector(dataFeature.selectTasks, (tasks) => {
  return tasks;
});

export const selectActiveTasks = createSelector(selectAllTasks, (tasks) => {
  return tasks.filter((task) => task.status === 'created' || task.status === 'in_progress');
});

export const selectCompletedTasks = createSelector(selectAllTasks, (tasks) => {
  return tasks.filter((task) => task.status === 'completed');
});

export const selectFailedTasks = createSelector(selectAllTasks, (tasks) => {
  return tasks.filter((task) => task.status === 'failed');
});

export const selectTasksError = createSelector(dataFeature.selectError, (error) => {
  return error;
});
