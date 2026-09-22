import { createSelector } from '@ngrx/store';
import { dataFeature } from '../../connection/state/data.reducer';
import { Platform } from 'src/app/core/interfaces/platform';

export const getInsightsForPlatform = (platformKey?: string) =>
  createSelector(dataFeature.selectCategories, (categories) => {
    const allPlatforms: Platform[] = [];
    categories.forEach((category) => {
      category.platforms?.forEach((platform) => {
        allPlatforms.push(platform);
      });
    });
    const platform = allPlatforms.find((platform) => platform.platform_key == platformKey);
    return platform?.insights;
  });
