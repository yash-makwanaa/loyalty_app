import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { WalletCardComponent } from '../../elements/wallet-card/wallet-card.component';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { getWallets } from '../../../state/wallets.actions';
import { Observable } from 'rxjs';
import { Wallet } from 'src/app/core/interfaces/user';
import { selectTotal, selectWallets } from '../../../state/wallets.selector';
import { AsyncPipe, DecimalPipe, NgFor } from '@angular/common';
import { Router } from '@angular/router';

@Component({
    selector: 'app-agent-wallet',
    imports: [HeaderComponent, WalletCardComponent, NgFor, AsyncPipe, DecimalPipe],
    templateUrl: './agent-wallet.component.html',
    styleUrl: './agent-wallet.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgentWalletComponent implements OnInit {
  private _store = inject(Store<AppState>);
  private _router = inject(Router);
  wallets$: Observable<Wallet[]> = this._store.select(selectWallets);
  total$: Observable<number> = this._store.select(selectTotal);

  ngOnInit(): void {
    this._store.dispatch(getWallets());
  }

  openAddresses() {
    this._router.navigate(['ai/public-address']);
  }

  openSwap() {
    this._router.navigate(['ai/swap']);
  }
}
