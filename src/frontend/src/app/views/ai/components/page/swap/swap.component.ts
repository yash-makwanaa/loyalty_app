import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TokenSelectionComponent } from '../../elements/token-selection/token-selection.component';
import { LifiService, QuoteRequest, ExchangeRequest, QuoteResponse } from '../../../services/lifi.service';
import { ChainRegistryService, ChainConfig } from 'src/app/views/connection/services/chain-registry.service';

export interface Token {
  address: string;
  chainId: number;
  symbol: string;
  name: string;
  decimals: number;
  logoURI: string;
  priceUSD: string;
  marketCapUSD?: number;
  volumeUSD24H?: number;
  verified?: boolean;
}

export interface Chain {
  id: number;
  name: string;
  logoURI: string;
  symbol: string;
}

@Component({
  selector: 'app-swap',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIcon, MatProgressSpinnerModule],
  templateUrl: './swap.component.html',
  styleUrls: ['./swap.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwapComponent implements OnInit {
  private _router = inject(Router);
  private _route = inject(ActivatedRoute);
  private _ref = inject(ChangeDetectorRef);
  private _bottomSheet = inject(MatBottomSheet);
  private _lifiService = inject(LifiService);
  private _snackBar = inject(MatSnackBar);
  private _chainRegistryService = inject(ChainRegistryService);

  // Default values as per requirements
  fromToken: Token = {
    address: '0x0000000000000000000000000000000000000000', // Native ETH
    chainId: 1,
    symbol: 'ETH',
    name: 'Ethereum',
    decimals: 18,
    logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png',
    priceUSD: '246.73'
  };

  toToken: Token = {
    address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // USDC on Polygon
    chainId: 137,
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png',
    priceUSD: '1.00'
  };

  fromChain: Chain = {
    id: 1,
    name: 'Ethereum',
    logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png',
    symbol: 'ETH'
  };

  toChain: Chain = {
    id: 137,
    name: 'Polygon',
    logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/3890.png',
    symbol: 'MATIC'
  };

  fromAmount: string = '0';
  toAmount: string = '0.00';
  usdValue: string = '';
  toUsdValue: string = '';
  isExchanging: boolean = false;
  // Previously hardcoded. Now empty by default and shown only when populated.
  availableBalance: string = '';
  toTokenBalance: string = '';

  // Available chains - loaded from backend
  availableChains: Chain[] = [];

  // Quote handling
  isLoadingQuote: boolean = false;
  quoteData: QuoteResponse | null = null;
  private _quoteTimeout?: any;
  quoteError: string = '';

  ngOnInit(): void {
    this.loadAvailableChains();
    this.handleQueryParams();
    this.calculateUsdValue();
    this.loadInitialTokenPrices();
    this.fetchFromTokenBalance();
    this.fetchToTokenBalance();
  }

  private loadAvailableChains(): void {
    this._chainRegistryService.loadChainMap().subscribe({
      next: (chainMap) => {
        if (chainMap) {
          this.availableChains = Object.values(chainMap).map((chain: ChainConfig) => ({
            id: chain.id,
            name: chain.displayName,
            logoURI: chain.icon,
            symbol: this.getChainSymbol(chain.id)
          }));
          this._ref.markForCheck();
        }
      },
      error: (error) => {
        console.error('Error loading chains:', error);
        // Fallback to hardcoded chains if API fails
        this.loadFallbackChains();
      }
    });
  }

  private loadFallbackChains(): void {
    this.availableChains = [
      { id: 1, name: 'Ethereum', logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png', symbol: 'ETH' },
      { id: 1151111081, name: 'Solana', logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/5426.png', symbol: 'SOL' },
      { id: 137, name: 'Polygon', logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/3890.png', symbol: 'MATIC' },
      { id: 56, name: 'BSC', logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1839.png', symbol: 'BNB' },
      { id: 42161, name: 'Arbitrum', logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/11841.png', symbol: 'ARB' },
      { id: 8453, name: 'Base', logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/27708.png', symbol: 'BASE' },
      { id: 1337, name: 'Hyperliquid', logoURI: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1337.png', symbol: 'HL' }
    ];
    this._ref.markForCheck();
  }

  private handleQueryParams(): void {
    this._route.queryParams.subscribe(params => {
      console.log('Query params received:', params);
      
      // Handle from token (native token)
      if (params['fromChain'] && params['fromTokenSymbol']) {
        const chainId = this.getChainIdFromName(params['fromChain']);
        console.log('Setting from token:', { chainId, symbol: params['fromTokenSymbol'] });
        
        this.fromChain = {
          id: chainId,
          name: params['fromChain'],
          logoURI: this.getChainIcon(chainId),
          symbol: params['fromTokenSymbol']
        };
        
        this.fromToken = {
          address: params['fromTokenAddress'] || '0x0000000000000000000000000000000000000000',
          chainId: chainId,
          symbol: params['fromTokenSymbol'],
          name: params['fromTokenName'] || params['fromTokenSymbol'],
          decimals: parseInt(params['fromTokenDecimals']) || 18,
          logoURI: this.getChainIcon(chainId),
          priceUSD: '0'
        };
      }

      // Handle to token (selected token)
      if (params['toChain'] && params['toTokenSymbol']) {
        const chainId = this.getChainIdFromName(params['toChain']);
        console.log('Setting to token:', { chainId, symbol: params['toTokenSymbol'], address: params['toTokenAddress'] });
        
        this.toChain = {
          id: chainId,
          name: params['toChain'],
          logoURI: this.getChainIcon(chainId),
          symbol: this.getChainSymbol(chainId)
        };
        
        this.toToken = {
          address: params['toTokenAddress'] || '',
          chainId: chainId,
          symbol: params['toTokenSymbol'],
          name: params['toTokenName'] || params['toTokenSymbol'],
          decimals: parseInt(params['toTokenDecimals']) || 9,
          logoURI: params['toTokenLogo'] || this.getTokenLogo(params['toTokenSymbol']), // Use passed logo or fallback
          priceUSD: '0'
        };

        // If no logo was passed, fetch real token logo from LiFi API
        if (!params['toTokenLogo']) {
          this.fetchTokenLogo(params['toTokenSymbol'], params['toTokenAddress'], chainId);
        }
      }

      console.log('Updated tokens:', { fromToken: this.fromToken, toToken: this.toToken });
      this._ref.markForCheck();
    });
  }

  private getChainIdFromName(chainName: string): number {
    const chainMap: { [key: string]: number } = {
      'ethereum': 1,
      'solana': 1151111081,
      'polygon': 137,
      'bsc': 56,
      'arbitrum': 42161,
      'base': 8453,
      'hyperliquid': 1337
    };
    return chainMap[chainName.toLowerCase()] || 1;
  }

  private getTokenLogo(symbol: string): string {
    // Default token logos - you can expand this
    const logoMap: { [key: string]: string } = {
      'SOL': 'https://s2.coinmarketcap.com/static/img/coins/64x64/5426.png',
      'ETH': 'https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png',
      'USDC': 'https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png',
      'USDT': 'https://s2.coinmarketcap.com/static/img/coins/64x64/825.png',
      'MATIC': 'https://s2.coinmarketcap.com/static/img/coins/64x64/3890.png',
      'BNB': 'https://s2.coinmarketcap.com/static/img/coins/64x64/1839.png',
      'ARB': 'https://s2.coinmarketcap.com/static/img/coins/64x64/11841.png',
      'BASE': 'https://s2.coinmarketcap.com/static/img/coins/64x64/27708.png',
      'PUMP': 'https://s2.coinmarketcap.com/static/img/coins/64x64/12345.png' // Add actual PUMP logo
    };
    return logoMap[symbol.toUpperCase()] || 'https://s2.coinmarketcap.com/static/img/coins/64x64/1.png';
  }

  private fetchTokenLogo(symbol: string, address: string, chainId: number): void {
    if (!symbol || !address) return;

    console.log('Fetching token logo for:', { symbol, address, chainId });

    // Use LiFi API to get token info including logo
    this._lifiService.searchTokensLiFi(undefined, 100, 'volume', chainId).subscribe({
      next: (response: any) => {
        try {
          if (response && response.tokens) {
            const lifiChainId = this._lifiService.getLifiChainId(chainId);
            const chainTokens = response.tokens[lifiChainId] || [];
            
            // Try to find token by address first, then by symbol
            let matchedToken = chainTokens.find((t: any) => 
              t.address && t.address.toLowerCase() === address.toLowerCase()
            );
            
            if (!matchedToken) {
              matchedToken = chainTokens.find((t: any) => 
                t.symbol && t.symbol.toUpperCase() === symbol.toUpperCase()
              );
            }

            if (matchedToken && matchedToken.logoURI) {
              console.log('Found token logo:', matchedToken.logoURI);
              this.toToken.logoURI = matchedToken.logoURI;
              this._ref.markForCheck();
            } else {
              console.log('Token logo not found in LiFi response, using fallback');
            }
          }
        } catch (error) {
          console.error('Error processing LiFi response for token logo:', error);
        }
      },
      error: (error) => {
        console.error('Error fetching token logo from LiFi:', error);
      }
    });
  }

  private getChainSymbol(chainId: number): string {
    const symbolMap: { [key: number]: string } = {
      1: 'ETH',
      1151111081: 'SOL', // Use backend chain ID for Solana
      137: 'MATIC',
      56: 'BNB',
      42161: 'ARB',
      8453: 'BASE',
      1337: 'HL'
    };
    return symbolMap[chainId] || 'UNKNOWN';
  }

  getChainIcon(chainId: number): string {
    const iconMap: { [key: number]: string } = {
      1: 'assets/images/icons/ethereum-icon.svg',
      1151111081: 'assets/images/icons/solana-icon.svg',
      137: 'assets/images/icons/polygon-icon.svg',
      56: 'assets/images/icons/bnb-icon.svg',
      42161: 'assets/images/icons/arbitrum-icon.svg',
      8453: 'assets/images/icons/base-icon.svg',
      1337: 'assets/images/icons/hyperliquid-icon.svg',
    };
    return iconMap[chainId] || 'assets/images/icons/ic_unknown_ticker.svg';
  }

  private loadInitialTokenPrices(): void {
    // Load price for fromToken based on its chain
    this._lifiService
      .searchTokensLiFi(undefined, 100, 'volume', this.fromChain.id)
      .subscribe({
        next: (response: any) => {
          const price = this.extractPriceFromLiFiResponse(
            response,
            this._lifiService.getLifiChainId(this.fromChain.id),
            this.fromToken.address,
            this.fromToken.symbol,
          );
          if (price) {
            this.fromToken.priceUSD = this.normalizePrice(price);
            this.calculateUsdValue();
          }
          this._ref.markForCheck();
        },
        error: (err) => {
          console.error('Failed to load from token price', err);
        },
      });

    // Load price for toToken based on its chain
    this._lifiService
      .searchTokensLiFi(undefined, 100, 'volume', this.toToken.chainId)
      .subscribe({
        next: (response: any) => {
          const price = this.extractPriceFromLiFiResponse(
            response,
            this._lifiService.getLifiChainId(this.toToken.chainId),
            this.toToken.address,
            this.toToken.symbol,
          );
          if (price) {
            this.toToken.priceUSD = this.normalizePrice(price);
          }
          this._ref.markForCheck();
        },
        error: (err) => {
          console.error('Failed to load to token price', err);
        },
      });

    // Attempt to load available balance from wallet balances endpoint if present in state later
    // For now, default to empty and only show when we can compute it
  }

  private extractPriceFromLiFiResponse(
    response: any,
    lifiChainId: number,
    tokenAddress: string,
    symbolFallback: string,
  ): string | undefined {
    try {
      if (!response || !response.tokens) return undefined;

      const chainTokens = response.tokens[lifiChainId] || [];
      const normalizedAddress = (tokenAddress || '').toLowerCase();

      let matched = chainTokens.find(
        (t: any) => (t.address || '').toLowerCase() === normalizedAddress,
      );

      if (!matched) {
        matched = chainTokens.find((t: any) => (t.symbol || '') === symbolFallback);
      }

      return matched?.priceUSD?.toString();
    } catch (e) {
      console.error('Error extracting price from LiFi response', e);
      return undefined;
    }
  }

  private normalizePrice(value: string | number): string {
    const n = typeof value === 'string' ? parseFloat(value) : value;
    if (!isFinite(n)) return '0.00';
    return n.toFixed(2);
  }

  onFromTokenClick(): void {
    const bottomSheetRef = this._bottomSheet.open(TokenSelectionComponent, {
      data: {
        selectedChain: this.fromChain,
        selectedToken: this.fromToken,
        availableChains: this.availableChains,
        type: 'from'
      },
      panelClass: 'token-selection-sheet'
    });

    bottomSheetRef.afterDismissed().subscribe(result => {
      if (result) {
        this.fromToken = result.token;
        this.fromChain = result.chain;
        this.calculateUsdValue();
        this.fetchFromTokenBalance();
        this.getQuote();
        this._ref.markForCheck();
      }
    });
  }

  onToTokenClick(): void {
    const bottomSheetRef = this._bottomSheet.open(TokenSelectionComponent, {
      data: {
        selectedChain: this.toChain,
        selectedToken: this.toToken,
        availableChains: this.availableChains,
        type: 'to'
      },
      panelClass: 'token-selection-sheet'
    });

    bottomSheetRef.afterDismissed().subscribe(result => {
      if (result) {
        this.toToken = result.token;
        this.toChain = result.chain;
        this.fetchToTokenBalance();
        this.getQuote();
        this._ref.markForCheck();
      }
    });
  }

  onAmountChange(): void {
    this.calculateUsdValue();
    this.getQuote();
  }

  private calculateUsdValue(): void {
    const amount = parseFloat(this.fromAmount) || 0;
    const price = parseFloat(this.fromToken.priceUSD) || 0;
    this.usdValue = (amount * price).toFixed(2);
    this._ref.markForCheck();
  }

  swapTokens(): void {
    // Swap from and to tokens
    const tempToken = this.fromToken;
    const tempChain = this.fromChain;
    
    this.fromToken = this.toToken;
    this.fromChain = this.toChain;
    this.toToken = tempToken;
    this.toChain = tempChain;
    
    this.calculateUsdValue();
    this.fetchFromTokenBalance();
    this.fetchToTokenBalance();
    this.getQuote();
    this._ref.markForCheck();
  }

  async onExchange(): Promise<void> {
    if (this.isExchanging) return;
    
    this.isExchanging = true;
    this._ref.markForCheck();

    try {
      // Show "Order placed" message (align with Quick Buy UX)
      this._snackBar.open('Order placed', 'Close', { duration: 3000 });

      // Convert amount to proper format (raw amount without decimal conversion)
      const amount = parseFloat(this.fromAmount).toString();
      
      const exchangeRequest: ExchangeRequest = {
        fromChain: this._lifiService.getChainName(this.fromChain.id),
        toChain: this._lifiService.getChainName(this.toChain.id),
        buyTokenTicker: this.toToken.symbol,
        buyTokenAddress: this.toToken.address,
        amount: amount,
        sellTokenTicker: this.fromToken.symbol,
        sellTokenAddress: this.fromToken.address,
        walletType: this._lifiService.getWalletType(this.fromChain.id)
      };
      
      console.log('Exchange request:', exchangeRequest);
      
      const exchangeResult = await this._lifiService.executeExchange(exchangeRequest).toPromise();
      
      if (exchangeResult) {
        this._snackBar.open('Transaction successful!', 'Close', { 
          duration: 5000,
          panelClass: ['success-snackbar']
        });
        console.log('Exchange successful:', exchangeResult);
      } else {
        throw new Error('Exchange failed');
      }
      
    } catch (error: any) {
      console.error('Exchange error:', error);
      
      // Handle different types of errors
      if (error.status === 504 || error.status === 408) {
        // Gateway timeout or request timeout - transaction might still succeed
        const explorerUrl = this.getBlockExplorerUrl();
        this._snackBar.open(`Transaction submitted but confirmation pending. Check your wallet or visit ${explorerUrl} to verify.`, 'Close', { 
          duration: 10000,
          panelClass: ['warning-snackbar']
        });
        console.log('Transaction may have succeeded despite timeout');
      } else if (error.status === 400) {
        // Bad request - likely a validation error
        this._snackBar.open('Invalid transaction parameters. Please check your inputs.', 'Close', { 
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      } else if (error.status === 500) {
        // Server error
        this._snackBar.open('Server error occurred. Please try again later.', 'Close', { 
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      } else {
        // Other errors
        this._snackBar.open('Transaction failed. Please try again.', 'Close', { 
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    } finally {
      this.isExchanging = false;
      this._ref.markForCheck();
    }
  }

  private getChainName(chainId: number): string {
    const chainMap: { [key: number]: string } = {
      1: 'ETHEREUM',
      1151111081: 'SOLANA',
      137: 'POLYGON',
      56: 'BSC',
      42161: 'ARBITRUM',
      8453: 'BASE'
    };
    return chainMap[chainId] || 'ETHEREUM';
  }

  setMaxAmount(): void {
    const bal = parseFloat(this.availableBalance);
    if (!isFinite(bal) || bal <= 0) return;
    this.fromAmount = this.availableBalance;
    this.calculateUsdValue();
    this.getQuote();
  }

  setPercentAmount(percent: number): void {
    const bal = parseFloat(this.availableBalance);
    if (!isFinite(bal) || bal <= 0) return;
    const value = (bal * percent).toFixed(6);
    this.fromAmount = parseFloat(value).toString();
    this.calculateUsdValue();
    this.getQuote();
  }

  getBlockExplorerUrl(): string {
    const explorerMap: { [key: number]: string } = {
      1: 'https://etherscan.io',
      1151111081: 'https://solscan.io',
      137: 'https://polygonscan.com',
      56: 'https://bscscan.com',
      42161: 'https://arbiscan.io',
      8453: 'https://basescan.org'
    };
    return explorerMap[this.fromChain.id] || 'https://etherscan.io';
  }

  goBack(): void {
    this._router.navigate(['ai/agent-wallet']);
  }

  // Helper method for template
  parseFloat(value: string): number {
    return parseFloat(value) || 0;
  }

  // Input focus/blur handlers (no-ops for keyboard UX consistency)
  onInputFocus(): void {}
  onInputBlur(): void {}

  // Quote handling methods
  private getQuote(): void {
    // Clear existing timeout
    if (this._quoteTimeout) {
      clearTimeout(this._quoteTimeout);
    }

    // Don't fetch quote if amount is 0 or invalid
    const amount = parseFloat(this.fromAmount);
    if (!amount || amount <= 0) {
      this.quoteData = null;
      this.toAmount = '0.00';
      this.toUsdValue = '';
      this.isLoadingQuote = false;
      this._ref.markForCheck();
      return;
    }

    // Debounce quote requests
    this._quoteTimeout = setTimeout(() => {
      this.fetchQuote();
    }, 500);
  }

  private fetchQuote(): void {
    this.isLoadingQuote = true;
    this.quoteError = '';
    this._ref.markForCheck();

    const request: QuoteRequest = {
      fromChain: this._lifiService.getChainName(this.fromChain.id),
      toChain: this._lifiService.getChainName(this.toChain.id),
      amount: this.fromAmount.toString(),
      sellTokenTicker: this.fromToken.symbol,
      sellTokenAddress: this.fromToken.address,
      buyTokenTicker: this.toToken.symbol,
      buyTokenAddress: this.toToken.address,
      walletType: this._lifiService.getWalletType(this.fromChain.id)
    };

    console.log('Quote request data:', request);

    this._lifiService.getQuote(request).subscribe({
      next: (response) => {
        this.quoteData = response;
        
        // Extract amounts from quote response
        if (response && response.estimate) {
          this.toAmount = this.formatTokenAmount(response.estimate.toAmount, this.toToken.decimals);
          this.toUsdValue = this.formatUSD(response.estimate.toAmountUSD || '0');
          this.usdValue = this.formatUSD(response.estimate.fromAmountUSD || '0');
          console.log('Quote received - toAmount:', this.toAmount);
          console.log('Quote received - toAmountUSD:', this.toUsdValue);
        }
        
        this.isLoadingQuote = false;
        this._ref.markForCheck();
      },
      error: (error) => {
        console.error('Error fetching quote:', error);
        this.quoteData = null;
        this.toAmount = '0.00';
        this.toUsdValue = '';
        this.quoteError = error?.error?.message || 'Failed to get quote. Please try again.';
        this.isLoadingQuote = false;
        this._ref.markForCheck();
      }
    });
  }

  formatTokenAmount(amount: string, decimals: number): string {
    const numAmount = parseFloat(amount);
    const divisor = Math.pow(10, decimals);
    const formattedAmount = (numAmount / divisor).toFixed(6);
    
    // Remove trailing zeros
    return parseFloat(formattedAmount).toString();
  }

  formatUSD(amount: string): string {
    const numAmount = parseFloat(amount);
    return numAmount.toFixed(2);
  }

  // Fetch wallet balance for from token
  private fetchFromTokenBalance(): void {
    try {
      if (!this.fromChain?.id || !this.fromToken?.address) {
        this.availableBalance = '';
        return;
      }
      const chainName = this._lifiService.getChainName(this.fromChain.id);
      this._lifiService.getWalletTokenBalance(chainName, this.fromToken.address).subscribe({
        next: (resp: any) => {
          const base = parseFloat(resp.amount || '0');
          const divisor = Math.pow(10, resp.decimals || this.fromToken.decimals || 0);
          const human = (base / divisor).toFixed(6);
          this.availableBalance = parseFloat(human).toString();
          this._ref.markForCheck();
        },
        error: (err: any) => {
          console.error('Failed to fetch from token balance', err);
          this.availableBalance = '';
          this._ref.markForCheck();
        }
      });
    } catch (e) {
      console.error('Error fetching from token balance', e);
      this.availableBalance = '';
    }
  }

  // Fetch wallet balance for to token
  private fetchToTokenBalance(): void {
    try {
      if (!this.toChain?.id || !this.toToken?.address) {
        this.toTokenBalance = '';
        return;
      }
      const chainName = this._lifiService.getChainName(this.toChain.id);
      this._lifiService.getWalletTokenBalance(chainName, this.toToken.address).subscribe({
        next: (resp: any) => {
          const base = parseFloat(resp.amount || '0');
          const divisor = Math.pow(10, resp.decimals || this.toToken.decimals || 0);
          const human = (base / divisor).toFixed(6);
          this.toTokenBalance = parseFloat(human).toString();
          this._ref.markForCheck();
        },
        error: (err: any) => {
          console.error('Failed to fetch to token balance', err);
          this.toTokenBalance = '';
          this._ref.markForCheck();
        }
      });
    } catch (e) {
      console.error('Error fetching to token balance', e);
      this.toTokenBalance = '';
    }
  }
}
