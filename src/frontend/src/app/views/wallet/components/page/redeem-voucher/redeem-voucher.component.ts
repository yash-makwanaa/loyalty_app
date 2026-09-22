import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { Router } from '@angular/router';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import { Observable, Subscription, take } from 'rxjs';
import { Brand, Voucher, VoucherDto } from 'src/app/core/interfaces/reward';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { claimVoucher, claimVoucherSuccess, getVouchers } from '../../../state/rewards.action';
import { selectBrand } from '../../../state/rewards.selector';
import { HowItWorksComponent } from '../../elements/how-it-works/how-it-works.component';
import { RedeemPointsComponent } from '../../elements/redeem-points/redeem-points.component';
import { TermsAndConditionsComponent } from '../../elements/terms-and-conditions/terms-and-conditions.component';
import { VoucherCardComponent } from '../../elements/voucher-card/voucher-card.component';
import { Context } from '../voucher-details/voucher-details.component';

@Component({
    selector: 'app-redeem-voucher',
    templateUrl: './redeem-voucher.component.html',
    styleUrls: ['./redeem-voucher.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, VoucherCardComponent]
})
export class RedeemVoucherComponent implements OnInit, OnDestroy {
  private readonly _bottomSheet = inject(MatBottomSheet);
  private readonly _router = inject(Router);
  private readonly _store = inject(Store<AppState>);
  private readonly _actionsSubject = inject(ActionsSubject);
  private readonly _analyticsService = inject(AnalyticsService);

  private _successSubscription?: Subscription;

  protected brandId: string;
  protected brand$?: Observable<Brand | undefined>;
  protected selectedVoucher?: Voucher;

  constructor() {
    this.brandId = this._router.getCurrentNavigation()?.extras?.state?.['brandId'] ?? '';

    this._successSubscription = this._actionsSubject
      .pipe(ofType(claimVoucherSuccess), take(1))
      .subscribe((x) => {
        if (this._successSubscription) {
          this._router.navigate(['wallet/voucher-detail'], {
            state: {
              claimedVoucher: x.claimedVoucher,
              context: Context.claimVoucher,
            },
            replaceUrl: true,
          });
        }
      });
  }

  ngOnDestroy(): void {
    this._successSubscription?.unsubscribe();
  }

  ngOnInit(): void {
    this._store.dispatch(getVouchers({ brand_id: this.brandId }));
    this.brand$ = this._store.select(selectBrand(this.brandId));
  }

  selectVoucher(voucher: Voucher): void {
    if (voucher.is_active) {
      this.selectedVoucher = voucher;
      this._analyticsService.log('voucher_selected', { voucher });
    }
  }

  redeemPoints(): void {
    const redeemPointsBottomsheetRef = this._bottomSheet.open(RedeemPointsComponent, {
      panelClass: 'height-auto',
      data: { points: this.selectedVoucher?.reward_points },
    });

    this._analyticsService.log('redeem_points_bottomsheet_opened', {
      selected_voucher: this.selectedVoucher,
    });

    redeemPointsBottomsheetRef.afterDismissed().subscribe((consent) => {
      if (consent && this.selectedVoucher) {
        this._analyticsService.log('redeem_points_consent_given', {
          selected_voucher: this.selectedVoucher,
        });

        const voucherDto: VoucherDto = {
          voucher_id: this.selectedVoucher.id,
          denomination: this.selectedVoucher.value_denominations,
        };

        this._store.dispatch(claimVoucher({ voucherDto }));
      } else {
        this._analyticsService.log('redeem_points_consent_denied', {
          selected_voucher: this.selectedVoucher,
        });
      }
    });
  }

  openTerms(): void {
    this._bottomSheet.open(TermsAndConditionsComponent, {
      panelClass: 'height-auto',
    });
    this._analyticsService.log('terms_and_conditons_bottomsheet_opened');
  }

  openHowItWorks(): void {
    this._bottomSheet.open(HowItWorksComponent, {
      panelClass: 'height-auto',
    });
    this._analyticsService.log('how_it_works_bottomsheet_opened');
  }
}
