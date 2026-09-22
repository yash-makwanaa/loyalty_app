import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, Inject } from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ExchangeService, ExecuteExchangeRequest } from '../../../services/exchange.service';
import { FormsModule } from '@angular/forms';

export interface QuickBuyData {
  tokenTicker: string;
  tokenAddress: string;
  chain: string;
  tokenName: string;
}

@Component({
  selector: 'app-quick-buy-bottom-sheet',
  imports: [CommonModule, FormsModule],
  templateUrl: './quick-buy-bottom-sheet.component.html',
  styleUrl: './quick-buy-bottom-sheet.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickBuyBottomSheetComponent {
  private _ref = inject(ChangeDetectorRef);
  private _snackBar = inject(MatSnackBar);
  private _exchangeService = inject(ExchangeService);
  
  constructor(
    private bottomSheetRef: MatBottomSheetRef<QuickBuyBottomSheetComponent>,
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: QuickBuyData,
  ) {
    this.initializeChainConfig();
  }

  ngOnInit(): void {
    this.predefinedAmounts = this.chainConfig.amounts;
  }

  private initializeChainConfig(): void {
    const chain = this.data.chain?.toLowerCase();
    
    switch (chain) {
      case 'solana':
        this.chainConfig = {
          nativeToken: 'SOL',
          nativeTokenAddress: '11111111111111111111111111111111',
          walletType: 'SVM',
          amounts: [0.25, 0.5, 1, 2, 5, 10]
        };
        break;
      case 'polygon':
        this.chainConfig = {
          nativeToken: 'MATIC',
          nativeTokenAddress: '0x0000000000000000000000000000000000000000', // Native MATIC
          walletType: 'EVM',
          amounts: [10, 25, 50, 100, 250, 500]
        };
        break;
      case 'ethereum':
        this.chainConfig = {
          nativeToken: 'ETH',
          nativeTokenAddress: '0x0000000000000000000000000000000000000000', // Native ETH
          walletType: 'EVM',
          amounts: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5]
        };
        break;
      case 'base':
        this.chainConfig = {
          nativeToken: 'ETH',
          nativeTokenAddress: '0x0000000000000000000000000000000000000000', // Native ETH
          walletType: 'EVM',
          amounts: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5]
        };
        break;
      case 'bsc':
        this.chainConfig = {
          nativeToken: 'BNB',
          nativeTokenAddress: '0x0000000000000000000000000000000000000000', // Native BNB
          walletType: 'EVM',
          amounts: [0.1, 0.25, 0.5, 1, 2.5, 5]
        };
        break;
      case 'arbitrum':
        this.chainConfig = {
          nativeToken: 'ETH',
          nativeTokenAddress: '0x0000000000000000000000000000000000000000', // Native ETH
          walletType: 'EVM',
          amounts: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5]
        };
        break;
      default:
        // Default to Solana if chain is not recognized
        this.chainConfig = {
          nativeToken: 'SOL',
          nativeTokenAddress: '11111111111111111111111111111111',
          walletType: 'SVM',
          amounts: [0.25, 0.5, 1, 2, 5, 10]
        };
    }
    
    this.selectedAmount = this.chainConfig.amounts[0]; // Set first amount as default
  }

  // Predefined amounts - will be set based on chain
  predefinedAmounts: number[] = [];
  selectedAmount: number = 0.25; // Default selection
  customAmount: string = '';
  isCustomAmount: boolean = false;
  isLoading: boolean = false;
  
  // Chain-specific configuration
  chainConfig = {
    nativeToken: 'SOL',
    nativeTokenAddress: '11111111111111111111111111111111',
    walletType: 'SVM' as 'EVM' | 'SVM',
    amounts: [0.25, 0.5, 1, 2, 5, 10]
  };

  getNativeTokenLogo(): string {
    const token = this.chainConfig.nativeToken.toUpperCase();
    switch (token) {
      case 'SOL':
        return 'assets/images/icons/solana-icon.svg';
      case 'ETH':
        return 'assets/images/icons/ethereum-icon.svg';
      case 'MATIC':
        return 'assets/images/icons/polygon-icon.svg';
      case 'BNB':
        return 'assets/images/icons/bnb-icon.svg';
      default:
        return 'assets/images/icons/ic_unknown_ticker.svg';
    }
  }

  selectPredefinedAmount(amount: number): void {
    this.selectedAmount = amount;
    this.isCustomAmount = false;
    this.customAmount = '';
    this._ref.detectChanges();
  }

  onCustomAmountChange(): void {
    if (this.customAmount) {
      this.isCustomAmount = true;
      const amount = parseFloat(this.customAmount);
      if (!isNaN(amount) && amount > 0) {
        this.selectedAmount = amount;
      }
    }
    this._ref.detectChanges();
  }

  getCurrentAmount(): number {
    return this.isCustomAmount && this.customAmount ? parseFloat(this.customAmount) : this.selectedAmount;
  }

  isAmountValid(): boolean {
    const amount = this.getCurrentAmount();
    return amount > 0 && !isNaN(amount);
  }

  close(): void {
    this.bottomSheetRef.dismiss();
  }

  private mapChainToApiEnum(chain: string): ExecuteExchangeRequest['fromChain'] {
    const chainMap: Record<string, ExecuteExchangeRequest['fromChain']> = {
      'solana': 'SOLANA',
      'polygon': 'POLYGON',
      'ethereum': 'ETHEREUM',
      'base': 'BASE',
      'bsc': 'BSC',
      'arbitrum': 'ARBITRUM'
    };
    
    return chainMap[chain?.toLowerCase()] || 'SOLANA';
  }

  confirmQuickBuy(): void {
    if (!this.isAmountValid()) {
      this._snackBar.open('Please enter a valid amount', 'Close', { duration: 3000 });
      return;
    }

    this.isLoading = true;
    this._ref.detectChanges();

    // Show order placed message
    this._snackBar.open('Order placed', 'Close', { duration: 2000 });

    const amount = this.getCurrentAmount().toString();
    const chainEnum = this.mapChainToApiEnum(this.data.chain);

    this._exchangeService
      .execute({
        fromChain: chainEnum,
        toChain: chainEnum,
        buyTokenTicker: this.data.tokenTicker,
        buyTokenAddress: this.data.tokenAddress,
        amount: amount,
        sellTokenTicker: this.chainConfig.nativeToken,
        sellTokenAddress: this.chainConfig.nativeTokenAddress,
        walletType: this.chainConfig.walletType,
      })
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          this._ref.detectChanges();
          this._snackBar.open('Order successful', 'Close', { duration: 3000 });
          this.close();
        },
        error: (err) => {
          this.isLoading = false;
          this._ref.detectChanges();
          this._snackBar.open('Order failed', 'Close', { duration: 3000, panelClass: ['snackbar-error'] });
        },
      });
  }
}
