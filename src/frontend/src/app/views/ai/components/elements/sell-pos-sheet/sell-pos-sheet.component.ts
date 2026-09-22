import { ChangeDetectionStrategy, Component, inject, Inject } from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { CommonModule, DecimalPipe } from '@angular/common';
import { PolymarketDataService } from '../../../services/polymarket-data.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-sell-pos-sheet',
  imports: [CommonModule, DecimalPipe],
  templateUrl: './sell-pos-sheet.component.html',
  styleUrl: './sell-pos-sheet.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SellPosSheetComponent {
  private _polymarketService = inject(PolymarketDataService);
  private _authservice = inject(AuthService);
  constructor(
    private bottomSheetRef: MatBottomSheetRef<SellPosSheetComponent>,
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: any,
    private snackBar: MatSnackBar,
  ) {}

  close(): void {
    this.bottomSheetRef.dismiss();
  }

  getReceiveAmount(): number {
    // Calculate the dollar amount the user will receive when selling
    // Formula: shares * current_price
    return this.data.size * this.data.cur_price;
  }

  cashOut(tokenId: string, isBuy: boolean, amount: number): void {
    this._polymarketService.tradeMarket(this.data.asset, false, this.data.size).subscribe({
      next: (res: any) => {
        if (res?.status === 'matched') {
          const receiveAmount = this.getReceiveAmount();
          this.snackBar.open(
            `Cash out successful! You sold ${this.data.size.toFixed(2)} shares of "${this.data.outcome}" for $${receiveAmount.toFixed(2)}`,
            'Close',
            {
              duration: 4000,
            },
          );
        } else {
          this.snackBar.open(`Cash out status: ${res?.status || 'unknown'}`, 'Close', {
            duration: 4000,
          });
        }

        setTimeout(() => {
          this.bottomSheetRef.dismiss({
            confirmed: true,
            tokenId,
            outcome: this.data.outcome,
            shares: amount,
            ...this.data,
            ...res,
          });
        }, 2000);
      },
      error: (err) => {
        this.snackBar.open('Cash out failed. Please try again.', 'Close', {
          duration: 3000,
          panelClass: ['snackbar-error'],
        });
        this._authservice.handleError(err);
        this.bottomSheetRef.dismiss({ confirmed: false, error: err });
      },
    });
  }
}
