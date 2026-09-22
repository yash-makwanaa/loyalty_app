import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { GiftCardsComponent } from './components/page/gift-cards/gift-cards.component';
import { MyVouchersComponent } from './components/page/my-vouchers/my-vouchers.component';
import { RedeemVoucherComponent } from './components/page/redeem-voucher/redeem-voucher.component';
import { VoucherDetailsComponent } from './components/page/voucher-details/voucher-details.component';
import { RewardsEffects } from './state/rewards.effects';
import { rewardsFeature } from './state/rewards.reducer';
import { WalletComponent } from './wallet.component';

export const WALLET_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState(rewardsFeature), provideEffects(RewardsEffects)],
    children: [
      {
        path: '',
        component: WalletComponent,
      },
      {
        path: 'my-vouchers',
        component: MyVouchersComponent,
      },
      {
        path: 'voucher-detail',
        component: VoucherDetailsComponent,
      },
      {
        path: 'gift-cards',
        component: GiftCardsComponent,
      },
      {
        path: 'redeem-voucher',
        component: RedeemVoucherComponent,
      },
    ],
  },
];
