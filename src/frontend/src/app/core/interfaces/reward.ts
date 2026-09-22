export interface Point {
  value?: number;
  decimals?: number;
  last_updated?: string;
}

export interface Reward {
  last_daily_reward?: string;
  points?: Point;
}

export interface BrandsApiResponse {
  claimed_voucher_count: number;
  brands: Brand[];
}

export interface Brand {
  id: string;
  display_name: string;
  logo: string;
  background_color: string;
  is_featured: boolean;
  is_locked: boolean;
  vouchers?: Voucher[];
}

export interface Voucher {
  id: string;
  brand_id: string;
  is_active: boolean;
  name: string;
  value_denominations: number;
  reward_points: number;
}

export interface VoucherDto {
  voucher_id: string;
  denomination: number;
}

export interface VoucherDetails {
  total_voucher?: number;
  total_amount?: number;
  vouchers?: ClaimedVoucher[];
}

export interface ClaimedVoucher {
  id: string;
  brand_id: string;
  voucher_code: string;
  logo: string;
  validity: string;
  reward_points: number;
  date: string;
  amount: number;
}
