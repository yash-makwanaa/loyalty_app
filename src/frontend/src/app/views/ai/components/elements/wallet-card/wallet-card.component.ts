import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  Input,
} from '@angular/core';
import { Wallet } from 'src/app/core/interfaces/user';
import { Clipboard } from '@angular/cdk/clipboard';
import { NgIf } from '@angular/common';

@Component({
    selector: 'app-wallet-card',
    imports: [NgIf],
    templateUrl: './wallet-card.component.html',
    styleUrl: './wallet-card.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class WalletCardComponent {
  private _clipboard = inject(Clipboard);
  private _ref = inject(ChangeDetectorRef);
  showCopiedText: boolean = false;
  @Input() wallet!: Wallet;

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
}
