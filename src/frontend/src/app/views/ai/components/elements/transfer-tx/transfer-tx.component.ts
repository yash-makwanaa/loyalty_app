import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
  AfterViewInit,
} from '@angular/core';
import { TransferToken } from 'src/app/core/interfaces/user';
import { CryptoService } from '../../../services/crypto.service';

@Component({
    selector: 'app-transfer-tx',
    imports: [CommonModule],
    templateUrl: './transfer-tx.component.html',
    styleUrl: './transfer-tx.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TransferTxComponent implements AfterViewInit {
  @Input() transaction?: TransferToken;
  private _cryptoService = inject(CryptoService);
  @Output() onStatusChange = new EventEmitter<TransferToken>();

  formatAddress(address?: string): string | undefined {
    if (!address || address.length < 20) {
      return address;
    }
    return `${address.slice(0, 4)}...${address.slice(-3)}`;
  }

  ngAfterViewInit() {
    this.checkTransactionStatus();
  }

  async checkTransactionStatus(): Promise<void> {
    if (!this.transaction?.transactionId) {
      if (this.transaction) {
        this.transaction.status = 'Failed';
      }
      this.onStatusChange?.emit(this.transaction);
      return;
    }
    const status = await this._cryptoService.getTransactionStatus(this.transaction.transactionId);
    this.transaction.status = status;
    this.onStatusChange?.emit(this.transaction);

    if (status === 'Pending') {
      setTimeout(() => {
        this.checkTransactionStatus();
      }, 1000);
    }
  }

  getStatusIcon(status?: 'Pending' | 'Failed' | 'Successful') {
    if (status === 'Pending' || (!status && this.transaction?.transactionId)) {
      return 'assets/images/icons/loader.png 1x, assets/images/icons/loader@2x.png 2x, assets/images/icons/loader@3x.png 3x';
    } else if (status === 'Successful') {
      return 'assets/images/icons/check-icon.png 1x, assets/images/icons/check-icon@2x.png 2x, assets/images/icons/check-icon@3x.png 3x';
    } else {
      return 'assets/images/icons/connection-error-2.png 1x, assets/images/icons/connection-error-2@2x.png 2x, assets/images/icons/connection-error-2@3x.png 3x';
    }
  }

  getExplorerUrl(): string | undefined {
    return this.transaction?.transactionId
      ? `https://solscan.io/tx/${this.transaction.transactionId}`
      : undefined;
  }

  formatAmount(amount?: number): string {
    if (amount === undefined || amount === null) return '';

    const scaled = Math.ceil(amount * 10000) / 10000;

    const fixed = scaled.toFixed(4);

    return fixed;
  }
}
