import { Category, Platform, PlatformDetails, Record } from 'src/app/core/interfaces/platform';
import { Campaign } from 'src/app/core/interfaces/quest';
import { Referral } from 'src/app/core/interfaces/referral';
import { Brand, ClaimedVoucher, VoucherDetails } from 'src/app/core/interfaces/reward';
import { Token, User } from 'src/app/core/interfaces/user';

export interface AppState {
  user?: User;
  token?: Token;
  labels?: Category[];
  platforms?: Platform[];
  platformDetails?: PlatformDetails;
  records?: Record[];
  referral?: Referral;
  campaigns?: Campaign[];
  brands?: Brand[];
  claimedVoucherCount?: number;
  myVouchers?: VoucherDetails;
}

export const initialState: AppState = {};
