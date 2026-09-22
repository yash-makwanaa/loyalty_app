import { Clipboard } from '@angular/cdk/clipboard';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { Router } from '@angular/router';
import { ClaimedVoucher } from 'src/app/core/interfaces/reward';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { IsValidHttpUrl } from 'src/app/shared/utils';
import { TermsAndConditionsComponent } from '../../elements/terms-and-conditions/terms-and-conditions.component';

export enum Context {
  viewVoucher,
  claimVoucher,
}

@Component({
    selector: 'app-voucher-details',
    templateUrl: './voucher-details.component.html',
    styleUrls: ['./voucher-details.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent]
})
export class VoucherDetailsComponent {
  private readonly _router = inject(Router);
  private readonly _bottomSheet = inject(MatBottomSheet);
  private readonly _clipboard = inject(Clipboard);
  private readonly _ref = inject(ChangeDetectorRef);
  private readonly _analyticsService = inject(AnalyticsService);

  protected showCopiedText = false;
  protected claimedVoucher: ClaimedVoucher;
  protected readonly Context = Context;
  protected context = Context.viewVoucher;
  protected readonly isValidHttpUrl = IsValidHttpUrl;

  constructor() {
    this.context =
      this._router.getCurrentNavigation()?.extras?.state?.['context'] ?? Context.viewVoucher;
    this.claimedVoucher = this._router.getCurrentNavigation()?.extras?.state?.['claimedVoucher'];
  }

  goToVouchers(): void {
    this._router.navigate(['wallet/my-vouchers']);
  }

  copyVoucherCode(code: string): void {
    const textCopied = this._clipboard.copy(code);
    if (textCopied) {
      this.showCopiedText = true;
    }
    setTimeout(() => {
      this.showCopiedText = false;
      this._ref.detectChanges();
    }, 1000);
    this._analyticsService.log('voucher_code_copied', {
      claimed_voucher: this.claimedVoucher,
    });
  }

  openTerms(): void {
    this._bottomSheet.open(TermsAndConditionsComponent);
    this._analyticsService.log('terms_and_conditons_bottomsheet_opened');
  }
}
