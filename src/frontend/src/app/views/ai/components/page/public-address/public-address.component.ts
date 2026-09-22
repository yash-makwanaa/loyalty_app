import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { Wallet } from 'src/app/core/interfaces/user';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { selectWallets } from '../../../state/wallets.selector';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Clipboard } from '@angular/cdk/clipboard';
import { SupportedChainsComponent } from '../../elements/supported-chains/supported-chains.component';

@Component({
    selector: 'app-public-address',
    imports: [HeaderComponent, NgFor, AsyncPipe, NgIf, SupportedChainsComponent],
    templateUrl: './public-address.component.html',
    styleUrl: './public-address.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PublicAddressComponent {
  private _clipboard = inject(Clipboard);
  private _ref = inject(ChangeDetectorRef);
  showCopiedText: boolean = false;
  private _store = inject(Store<AppState>);
  wallets$: Observable<Wallet[]> = this._store.select(selectWallets);

  ICON_MAP: { name: string; icon: string }[] = [
    { name: 'solana', icon: 'solana-icon.svg' },
    { name: 'ethereum', icon: 'ethereum-icon.svg' },
  ];

  copyPublicAddress(address: string) {
    const textCopied = this._clipboard.copy(address);
    if (textCopied) {
      this.showCopiedText = true;
    }
    setTimeout(() => {
      this.showCopiedText = false;
      this._ref.detectChanges();
    }, 1000);
  }
  formatAddress(address: string): string {
    if (!address || address.length < 20) {
      return address;
    }
    return `${address.slice(0, 15)}........${address.slice(-5)}`;
  }

  getIcon(name?: string): string {
    const normalized = (name || '').toLowerCase();
    const match = this.ICON_MAP.find((x) => normalized.startsWith(x.name));
    const icon = match?.icon || 'ic_unknown_ticker.svg';
    return `assets/images/icons/${icon}`;
  }
}
