import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { ClaimedVoucher, VoucherDetails } from 'src/app/core/interfaces/reward';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { getVoucherDetails } from '../../../state/rewards.action';
import { selectVoucherDetails } from '../../../state/rewards.selector';
import { VoucherCardComponent } from '../../elements/voucher-card/voucher-card.component';
import { Context } from '../voucher-details/voucher-details.component';

@Component({
    selector: 'app-my-vouchers',
    templateUrl: './my-vouchers.component.html',
    styleUrls: ['./my-vouchers.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, VoucherCardComponent]
})
export class MyVouchersComponent implements OnInit {
  private readonly _router = inject(Router);
  private readonly _store = inject(Store<AppState>);

  protected voucherDetails$?: Observable<VoucherDetails>;

  ngOnInit(): void {
    this._store.dispatch(getVoucherDetails());
    this.voucherDetails$ = this._store.select(selectVoucherDetails);
  }

  goToVoucherDetails(claimedVoucher: ClaimedVoucher): void {
    this._router.navigate(['wallet/voucher-detail'], {
      state: {
        claimedVoucher,
        context: Context.viewVoucher,
      },
    });
  }
}
