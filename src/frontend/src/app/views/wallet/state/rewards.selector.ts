import { createSelector } from '@ngrx/store';
import { rewardsFeature } from './rewards.reducer';

export const selectBrands = createSelector(rewardsFeature.selectBrands, (state) => state ?? []);
export const selectClaimedVoucherCount = createSelector(
  rewardsFeature.selectClaimedVoucherCount,
  (state) => state ?? [],
);
export const selectVoucherDetails = createSelector(
  rewardsFeature.selectMyVouchers,
  (state) => state ?? [],
);

export const selectBrand = (id: string) =>
  createSelector(selectBrands, (brands) => {
    return brands.find((brand) => brand.id === id);
  });
