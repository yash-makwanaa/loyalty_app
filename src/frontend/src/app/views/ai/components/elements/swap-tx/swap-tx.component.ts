import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  AfterViewInit,
  Output,
} from '@angular/core';
import { SwapCard } from 'src/app/core/interfaces/user';
import { CommonModule } from '@angular/common';
import { LifiService } from '../../../services/lifi.service';
import { firstValueFrom } from 'rxjs';
import {
  ChainConfig,
  ChainRegistryService,
} from 'src/app/views/connection/services/chain-registry.service';

@Component({
  selector: 'app-swap-tx',
  imports: [CommonModule],
  templateUrl: './swap-tx.component.html',
  styleUrl: './swap-tx.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwapTxComponent implements AfterViewInit {
  @Input() swap?: SwapCard;
  private _lifiService = inject(LifiService);
  private _chainRegistryService = inject(ChainRegistryService);
  @Output() onStatusChange = new EventEmitter<SwapCard>();
  private _ref = inject(ChangeDetectorRef);
  chains: ChainConfig[] = [];
  showFullAmount: boolean = false;
  value: string = '';
  amountString: string = '';
  showErrorPopup: boolean = false;
  errorMessage: string = '';
  txStatuses: any;
  txLink: string | undefined;
  showTransactionDetails: boolean = false;
  ICON_MAP = {
    Pending: 'loader.png',
    Done: 'check-icon.png',
    Failed: 'connection-error-2.png',
    Not_Found: 'connection-error-2.png',
    Invalid: 'connection-error-2.png',
  };

  ngOnInit() {
    const map = this._chainRegistryService.getChainMap();
    if (!map) return;
    this.chains = Object.values(map);
  }

  ngAfterViewInit() {
    this.checkTransactionStatus();
  }

  async getTxStatus(txId: string): Promise<{
    status: 'Done' | 'Failed' | 'Pending' | 'Not_Found' | 'Invalid';
    substatus?: string;
    substatusMessage?: string;
    receivingDecimals?: number;
    receivingAmount?: string;
    txLink?: string;
  }> {
    try {
      const lifiStatus = await firstValueFrom(this._lifiService.getTransactionStatus(txId));

      const statusMap: Record<string, 'Done' | 'Failed' | 'Pending' | 'Not_Found' | 'Invalid'> = {
        DONE: 'Done',
        FAILED: 'Failed',
        PENDING: 'Pending',
        NOT_FOUND: 'Not_Found',
        INVALID: 'Invalid',
      };

      const status = statusMap[lifiStatus.status] || 'Pending';

      return {
        status,
        substatus: lifiStatus.substatus,
        substatusMessage: lifiStatus.substatusMessage,
        receivingAmount: lifiStatus.receiving?.amount,
        receivingDecimals: lifiStatus.receiving?.token?.decimals,
        txLink: lifiStatus.sending?.txLink || lifiStatus.receiving?.txLink,
      };
    } catch (error) {
      console.error('Transaction Status Error:', error);
      return { status: 'Failed' };
    }
  }

  async checkTransactionStatus(): Promise<void> {
    if (!this.swap || !this.swap.transactionIds || this.swap.transactionIds.length === 0) {
      this.swap!.status = 'Not_Found';
      this.onStatusChange.emit(this.swap);
      this._ref.detectChanges();
      return;
    }

    try {
      const statuses = await Promise.all(
        this.swap.transactionIds.map((txId) => this.getTxStatus(txId)),
      );
      this.txStatuses = statuses;
      const allDone = statuses.every((s) => s.status === 'Done');
      const allFailed = statuses.every((s) => s.status === 'Failed');
      const hasPending = statuses.some((s) => s.status === 'Pending');

      if (allDone) {
        this.swap.status = 'Done';
      } else if (allFailed) {
        this.swap.status = 'Failed';
      } else if (hasPending) {
        this.swap.status = 'Pending';
      } else {
        this.swap.status = 'Failed';
      }

      this.onStatusChange.emit(this.swap);
      this._ref.detectChanges();

      if (this.swap.status === 'Pending') {
        setTimeout(() => {
          this.checkTransactionStatus();
        }, 1000);
      }
    } catch (error) {
      this.swap.status = 'Failed';
      this.onStatusChange.emit(this.swap);
      this._ref.detectChanges();
    }
  }

  getStatusIcon(status?: 'Pending' | 'Failed' | 'Done' | 'Not_Found' | 'Invalid') {
    const icon = this.ICON_MAP[status || 'Pending'];
    return `assets/images/icons/${icon} 1x, assets/images/icons/${icon} 2x, assets/images/icons/${icon} 3x`;
  }

  getExplorerUrl(): string | undefined {
    const swap = this.swap;
    if (!swap || !swap.transactionIds?.length) return;

    const txId = swap.transactionIds[0];
    if (!this.chains) return;

    const matchingConfig = Object.values(this.chains).find(
      (config) => config.birdeye?.toLowerCase() === swap.fromChain?.toLowerCase(),
    );

    return matchingConfig?.explorer ? `${matchingConfig.explorer}${txId}` : undefined;
  }

  toggleAmount() {
    this.showFullAmount = !this.showFullAmount;
  }

  formatAmount(amount?: number): string {
    if (amount === undefined || amount === null) return '';

    const scaled = Math.ceil(amount * 10000) / 10000;

    const fixed = scaled.toFixed(4);

    return fixed;
  }

  truncateAmount(amountStr: string): string {
    if (amountStr.length <= 10) return amountStr;

    return `${amountStr.slice(0, 4)}...........${amountStr.slice(-3)}`;
  }

  formatAddress(address?: string): string | undefined {
    if (!address || address.length < 20) {
      return address;
    }
    return `${address.slice(0, 4)}...........${address.slice(-3)}`;
  }

  toggleErrorPopup() {
    if (
      this.swap?.status === 'Failed' ||
      this.swap?.status === 'Not_Found' ||
      this.swap?.status === 'Invalid'
    ) {
      this.showErrorPopup = !this.showErrorPopup;

      if (this.swap?.error) {
        const error = this.swap.error;
        if (typeof error === 'string') {
          this.errorMessage = error;
        }
      } else {
        this.errorMessage = 'Transaction failed';
      }
    }
  }

  closeErrorPopup() {
    this.showErrorPopup = false;
  }

  toggleTransactionDetailsPopup() {
    this.showTransactionDetails = !this.showTransactionDetails;
  }

  closeTransactionDetailsPopup() {
    this.showTransactionDetails = false;
  }

  getChainIcon(chain?: string): string {
    const normalized = (chain || '').toLowerCase();
    const match = Object.values(this.chains).find(
      (config) => config.birdeye?.toLowerCase() === normalized,
    );
    return match?.icon || 'assets/images/icons/ic_unknown_ticker.svg';
  }

  formatTokenAmount(amount: string, decimals: number): string {
    const divisor = Math.pow(10, decimals);
    const formatted = parseFloat(amount) / divisor;
    return formatted.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  }

  async redirectToTxLink(): Promise<void> {
    if (!this.swap?.transactionIds?.length) return;

    const txId = this.swap.transactionIds[0];
    const result = await this.getTxStatus(txId);
    const txLink = result.txLink;

    setTimeout(() => {
      if (txLink) {
        window.open(txLink, '_blank');
      }
    });
  }
}
