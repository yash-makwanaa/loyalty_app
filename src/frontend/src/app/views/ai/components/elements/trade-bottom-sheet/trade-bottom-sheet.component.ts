import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  Inject,
} from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { CommonModule, DecimalPipe } from '@angular/common';
import { PolymarketDataService } from '../../../services/polymarket-data.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-trade-bottom-sheet',
  imports: [CommonModule, DecimalPipe],
  templateUrl: './trade-bottom-sheet.component.html',
  styleUrl: './trade-bottom-sheet.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TradeBottomSheetComponent {
  private _polymarketDataService = inject(PolymarketDataService);
  constructor(
    private _ref: MatBottomSheetRef<TradeBottomSheetComponent>,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar,
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: { market: any; action: string; outcome?: string },
  ) {}
  amount = 0;
  yesOutcome: string = '';
  noOutcome: string = '';
  yesTokenId: string = '';
  noTokenId: string = '';
  yesOutcomePrice: string = '';
  noOutcomePrice: string = '';
  ngOnInit() {
    this.initializeTradeData();
    console.log(this.yesOutcomePrice);
  }

  confirmTrade(): void {
    const isBuy = this.data.action.toLowerCase() === 'buy';
    
    // Determine which outcome and token to use based on the outcome parameter
    let outcome: string;
    let tokenId: string;
    let outcomePriceRaw: string;
    
    if (this.data.outcome) {
      // Use the specific outcome passed from the button click
      outcome = this.data.outcome;
      if (outcome === this.yesOutcome) {
        tokenId = this.yesTokenId;
        outcomePriceRaw = this.yesOutcomePrice;
      } else if (outcome === this.noOutcome) {
        tokenId = this.noTokenId;
        outcomePriceRaw = this.noOutcomePrice;
      } else {
        // Fallback to old logic if outcome doesn't match
        outcome = isBuy ? this.yesOutcome : this.noOutcome;
        tokenId = isBuy ? this.yesTokenId : this.noTokenId;
        outcomePriceRaw = isBuy ? this.yesOutcomePrice : this.noOutcomePrice;
      }
    } else {
      // Fallback to old logic if no outcome specified
      outcome = isBuy ? this.yesOutcome : this.noOutcome;
      tokenId = isBuy ? this.yesTokenId : this.noTokenId;
      outcomePriceRaw = isBuy ? this.yesOutcomePrice : this.noOutcomePrice;
    }

    const outcomePrice = parseFloat(outcomePriceRaw);
    const totalAmount = this.amount * outcomePrice;

    if (isNaN(totalAmount) || totalAmount < 1) {
      this.snackBar.open('Total amount must be at least 1', 'Close', {
        duration: 3000,
        panelClass: ['snackbar-error'],
      });
      return;
    }

    this._polymarketDataService.tradeMarket(tokenId, isBuy, totalAmount).subscribe({
      next: (res: any) => {
        if (res?.status === 'matched') {
          this.snackBar.open(
            `Trade successful! You bought ${this.amount} shares of "${outcome}"`,
            'Close',
            {
              duration: 4000,
            },
          );
        } else {
          this.snackBar.open(`Trade status: ${res?.status || 'unknown'}`, 'Close', {
            duration: 4000,
          });
        }

        this._ref.dismiss({
          confirmed: true,
          tokenId,
          outcome,
          amount: totalAmount,
          shares: this.amount,
          ...this.data,
          ...res,
        });
      },
      error: (err) => {
        this.snackBar.open('Trade failed. Please try again.', 'Close', {
          duration: 3000,
          panelClass: ['snackbar-error'],
        });
        this._ref.dismiss({ confirmed: false, error: err });
      },
    });
  }

  close() {
    this._ref.dismiss({ confirmed: false });
  }
  initializeTradeData(): void {
    let tokenIds: string[] = [];
    let outcomes: string[] = [];
    let outcomePrices: string[] = [];

    try {
      tokenIds = JSON.parse(this.data.market.clobTokenIds);
      outcomePrices = JSON.parse(this.data.market.outcomePrices);
      outcomes = Array.isArray(this.data.market.outcomes)
        ? this.data.market.outcomes
        : JSON.parse(this.data.market.outcomes);
    } catch (error) {
      return;
    }

    if (outcomes.length >= 2 && tokenIds.length >= 2 && outcomePrices.length >= 2) {
      this.yesOutcome = outcomes[0];
      this.noOutcome = outcomes[1];
      this.yesTokenId = tokenIds[0];
      this.noTokenId = tokenIds[1];
      this.yesOutcomePrice = outcomePrices[0];
      this.noOutcomePrice = outcomePrices[1];
    }
  }

  increaseAmount(step: number = 1): void {
    this.amount += step;
    this.cdr.detectChanges();
  }

  decreaseAmount(step: number = 1): void {
    if (this.amount - step >= 0) {
      this.amount -= step;
      this.cdr.detectChanges();
    }
  }

  getDollarValue(): number {
    if (this.amount <= 0) return 0;
    const currentPrice = this.getCurrentPrice();
    return this.amount * parseFloat(currentPrice);
  }

  getPotentialWinnings(): number {
    if (this.amount <= 0) return 0;
    // In prediction markets, if you're correct, you win $1 per share
    return this.amount * 1.0;
  }

  getCurrentOutcome(): string {
    if (this.data.outcome) {
      return this.data.outcome;
    }
    // Fallback to old logic
    return this.data.action.toLowerCase() === 'buy' ? this.yesOutcome : this.noOutcome;
  }

  getCurrentPrice(): string {
    if (this.data.outcome) {
      if (this.data.outcome === this.yesOutcome) {
        return this.yesOutcomePrice;
      } else if (this.data.outcome === this.noOutcome) {
        return this.noOutcomePrice;
      }
    }
    // Fallback to old logic
    return this.data.action.toLowerCase() === 'buy' ? this.yesOutcomePrice : this.noOutcomePrice;
  }
}
