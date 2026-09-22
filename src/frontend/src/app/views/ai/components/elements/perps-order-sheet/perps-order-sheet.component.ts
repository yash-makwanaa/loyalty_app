import { ChangeDetectionStrategy, Component, Inject, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PerpsOrdersService } from 'src/app/views/ai/services/perps-orders.service';

export interface PerpsOrderSheetData {
  action: 'Long' | 'Short';
  token?: { ticker: string; name?: string; price?: number; leverage?: string | number };
}

@Component({
  standalone: true,
  selector: 'app-perps-order-sheet',
  imports: [CommonModule, FormsModule],
  templateUrl: './perps-order-sheet.component.html',
  styleUrl: './perps-order-sheet.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerpsOrderSheetComponent implements OnInit {
  private _ref = inject(MatBottomSheetRef<PerpsOrderSheetComponent>);
  private _orders = inject(PerpsOrdersService);
  private _snackBar = inject(MatSnackBar);

  constructor(@Inject(MAT_BOTTOM_SHEET_DATA) public data: PerpsOrderSheetData) {}

  size: number = 10;
  leverage: number = 1;
  isSubmitting = false;

  ngOnInit(): void {
    const min = this.minUsd;
    if (min && (!this.size || this.size < min)) {
      this.size = min;
    }
  }

  get maxLeverage(): number {
    const raw = this.data?.token?.leverage ?? '50x';
    const parsed = parseInt(String(raw).replace(/[^0-9]/g, ''), 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 50;
  }

  private getSizeTick(ticker?: string): number {
    const t = (ticker || '').toUpperCase();
    switch (t) {
      case 'BTC':
        return 0.001;
      case 'ETH':
        return 0.01;
      case 'SOL':
        return 0.1;
      default:
        return 0.001;
    }
  }

  get minUsd(): number {
    const price = Number(this.data?.token?.price) || 0;
    const tick = this.getSizeTick(this.data?.token?.ticker);
    const byTick = price * tick;
    return Math.max(10, Math.ceil(byTick * 100) / 100);
  }

  onConfirm(): void {
    if (!this.data?.token?.ticker) return;
    if (!this.size || this.size < this.minUsd || this.isSubmitting) {
      this.size = Math.max(this.size || 0, this.minUsd);
      return;
    }
    this.isSubmitting = true;

    const isBuy = this.data.action === 'Long';
    const mark = Number(this.data.token?.price) || 0;
    const px = Math.round(mark);
    const limit_price = isBuy ? px + 1 : px - 1;
    const sz = +(this.size / (limit_price || 1)).toFixed(this.getSizeDecimals(this.data.token?.ticker || ''));

    this._orders
      .buySellPerps(isBuy, sz, limit_price, this.data.token!.ticker, this.leverage)
      .subscribe({
        next: () => {
          this._snackBar.open('Order placed', 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
          this._ref.dismiss({ size: this.size, leverage: this.leverage });
        },
        error: () => {
          this._snackBar.open('Order failed. Please try again.', 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
          this.isSubmitting = false;
        },
      });
  }

  onCancel(): void {
    this._ref.dismiss();
  }

  private getSizeDecimals(ticker: string): number {
    const t = (ticker || '').toUpperCase();
    switch (t) {
      case 'BTC':
        return 3;
      case 'ETH':
        return 2;
      case 'SOL':
        return 1;
      default:
        return 3;
    }
  }
}


