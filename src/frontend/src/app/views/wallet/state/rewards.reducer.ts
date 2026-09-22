import { createFeature, createReducer, on } from '@ngrx/store';
import { Brand, ClaimedVoucher, VoucherDetails } from 'src/app/core/interfaces/reward';
import {
  claimVoucherSuccess,
  getBrandsSuccess,
  getVoucherDetailsSuccess,
  getVouchersSuccess,
} from './rewards.action';

export interface RewardsState {
  brands: Brand[];
  claimedVoucherCount: number;
  myVouchers: VoucherDetails;
}

const initialState: RewardsState = {
  brands: [],
  claimedVoucherCount: 0,
  myVouchers: {},
};

const rewardsReducer = createReducer(
  initialState,
  on(getBrandsSuccess, (state, value) => {
    return { ...state, brands: value.brands, claimedVoucherCount: value.claimedVoucherCount };
  }),
  on(getVouchersSuccess, (state, value) => {
    const brands = state.brands.map((b) => {
      if (b.id === value.brand_id) {
        const brand: Brand = { ...b, vouchers: value.vouchers };
        return brand;
      }
      return b;
    });
    return { ...state, brands: brands };
  }),
  on(claimVoucherSuccess, (state, value) => {
    const claimedVouchers = [...(state.myVouchers.vouchers || []), value.claimedVoucher];
    const myVouchers = { ...state.myVouchers, vouchers: claimedVouchers };
    return { ...state, myVouchers: myVouchers };
  }),
  on(getVoucherDetailsSuccess, (state, value) => {
    return { ...state, myVouchers: value.voucherDetails };
  }),
);

const rewardsFeatureName = 'rewards';

export const rewardsFeature = createFeature({
  name: rewardsFeatureName,
  reducer: rewardsReducer,
});
