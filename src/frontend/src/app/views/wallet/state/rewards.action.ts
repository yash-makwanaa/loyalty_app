import { createAction, props } from '@ngrx/store';
import {
  Brand,
  ClaimedVoucher,
  Voucher,
  VoucherDetails,
  VoucherDto,
} from 'src/app/core/interfaces/reward';

export const getBrands = createAction('[GET_BRANDS] Get Brands');
export const getBrandsSuccess = createAction(
  '[GET_BRANDS_SUCCESS] Get Brands Success',
  props<{ brands: Brand[]; claimedVoucherCount: number }>(),
);
export const getBrandsFailed = createAction(
  '[GET_BRANDS_FAILED] Get Brands Failed',
  props<{ error: Error }>(),
);

export const getVouchers = createAction(
  '[GET_VOUCHERS] Get Vouchers',
  props<{ brand_id: string }>(),
);
export const getVouchersSuccess = createAction(
  '[GET_VOUCHERS_SUCCESS] Get Vouchers Success',
  props<{ brand_id: string; vouchers: Voucher[] }>(),
);
export const getVouchersFailed = createAction(
  '[GET_VOUCHERS_FAILED] Get Vouchers Failed',
  props<{ error: Error }>(),
);

export const claimVoucher = createAction(
  '[CLAIM_VOUCHER] Claim Voucher',
  props<{ voucherDto: VoucherDto }>(),
);
export const claimVoucherSuccess = createAction(
  '[CLAIM_VOUCHER_SUCCESS] Claim Voucher Success',
  props<{ claimedVoucher: ClaimedVoucher }>(),
);
export const claimVoucherFailed = createAction(
  '[CLAIM_VOUCHER_FAILED] Claim Voucher Failed',
  props<{ error: Error }>(),
);

export const getVoucherDetails = createAction('[GET_VOUCHER_DETAILS] Get Voucher Details');
export const getVoucherDetailsSuccess = createAction(
  '[GET_VOUCHER_DETAILS_SUCCESS] Get Voucher Details Success',
  props<{ voucherDetails: VoucherDetails }>(),
);
export const getVoucherDetailsFailed = createAction(
  '[GET_VOUCHER_DETAILS_FAILED] Get Voucher Details Failed',
  props<{ error: Error }>(),
);
