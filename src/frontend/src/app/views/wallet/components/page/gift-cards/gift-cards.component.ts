import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Brand } from 'src/app/core/interfaces/reward';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { selectBrands } from '../../../state/rewards.selector';
import { VoucherCardComponent } from '../../elements/voucher-card/voucher-card.component';

@Component({
    selector: 'app-gift-cards',
    templateUrl: './gift-cards.component.html',
    styleUrls: ['./gift-cards.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, VoucherCardComponent]
})
export class GiftCardsComponent implements OnInit {
  private readonly _router = inject(Router);
  private readonly _store = inject(Store<AppState>);

  protected brands$?: Observable<Brand[]>;

  ngOnInit(): void {
    this.brands$ = this._store.select(selectBrands);
  }

  onClaim(brandId: string): void {
    this._router.navigate(['wallet/redeem-voucher'], {
      state: { brandId },
    });
  }
}
