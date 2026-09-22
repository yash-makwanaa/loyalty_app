import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { ReferralComponent } from 'src/app/shared/components/element/referral/referral.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { CashoutComponent } from './components/elements/cashout/cashout.component';
import { CoinsCardComponent } from './components/elements/coins-card/coins-card.component';
import { GiftCardComponent } from './components/elements/gift-card/gift-card.component';
import { VoucherCardComponent } from './components/elements/voucher-card/voucher-card.component';
import { getBrands } from './state/rewards.action';
import { selectBrands, selectClaimedVoucherCount } from './state/rewards.selector';

@Component({
    selector: 'app-wallet',
    templateUrl: './wallet.component.html',
    styleUrls: ['./wallet.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        BottomNavigationComponent,
        HeaderComponent,
        CoinsCardComponent,
        GiftCardComponent,
        VoucherCardComponent,
        ReferralComponent,
        MatIcon,
    ]
})
export class WalletComponent implements OnInit {
  private readonly _router = inject(Router);
  private readonly _bottomSheet = inject(MatBottomSheet);
  private readonly _store = inject(Store<AppState>);
  private readonly _analyticsService = inject(AnalyticsService);

  protected readonly brands$ = this._store.select(selectBrands).pipe(takeUntilDestroyed());

  protected readonly claimedVoucherCount$ = this._store
    .select(selectClaimedVoucherCount)
    .pipe(takeUntilDestroyed());

  ngOnInit(): void {
    this._store.dispatch(getBrands());
  }

  goToReferralPage(): void {
    this._router.navigate(['connection/referral']);
  }

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  openVouchers(): void {
    this._router.navigate(['wallet/my-vouchers']);
  }

  onClaim(brandId: string): void {
    this._router.navigate(['wallet/redeem-voucher'], {
      state: { brandId },
    });
  }

  onCashOut(): void {
    this._bottomSheet.open(CashoutComponent, {
      panelClass: 'height-auto',
    });
    this._analyticsService.log('cashout_clicked');
  }
}
