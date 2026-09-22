import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { MatIcon } from '@angular/material/icon';
import { LifiService } from '../../../services/lifi.service';
import { Token, Chain } from '../../page/swap/swap.component';

export interface TokenSearchResponse {
  chainId: number;
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  priceUSD: string;
  logoURI: string;
  marketCapUSD?: number;
  volumeUSD24H?: number;
  verified?: boolean;
}

@Component({
  selector: 'app-token-selection',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIcon],
  templateUrl: './token-selection.component.html',
  styleUrls: ['./token-selection.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TokenSelectionComponent implements OnInit {
  private _bottomSheetRef = inject(MatBottomSheetRef);
  private _ref = inject(ChangeDetectorRef);
  private _lifiService = inject(LifiService);
  private _data = inject(MAT_BOTTOM_SHEET_DATA);

  selectedChain: Chain = this._data.selectedChain;
  selectedToken: Token = this._data.selectedToken;
  availableChains: Chain[] = this._data.availableChains;
  type: 'from' | 'to' = this._data.type;

  searchQuery: string = '';
  tokens: Token[] = [];
  isLoading: boolean = false;
  hasSearched: boolean = false;
  sortBy: 'volume' | 'marketCap' | 'name' = 'volume';
  showVerifiedOnly: boolean = false;
  private searchTimeout: any;

  ngOnInit(): void {
    this.loadTokensForChain(this.selectedChain.id);
  }

  ngOnDestroy(): void {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
  }

  onChainSelect(chain: Chain): void {
    this.selectedChain = chain;
    this.searchQuery = '';
    this.loadTokensForChain(chain.id);
    this._ref.markForCheck();
  }

  onSearchChange(): void {
    // Debounce search like the widget (320ms)
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    
    this.searchTimeout = setTimeout(() => {
      if (this.searchQuery.trim().length >= 2) {
        this.searchTokens();
      } else if (this.searchQuery.trim().length === 0) {
        this.loadTokensForChain(this.selectedChain.id);
      }
    }, 320);
  }

  private loadTokensForChain(chainId: number): void {
    this.isLoading = true;
    this.hasSearched = false;
    this._ref.markForCheck();

    // Load popular tokens for the selected chain
    this.searchTokens('', chainId);
  }

    private searchTokens(query: string = '', chainId?: number): void {
      this.isLoading = true;
      this._ref.markForCheck();

      const searchQuery = query || this.searchQuery;
      const targetChainId = chainId || this.selectedChain.id;

      // Try LiFi API approach first with optimized parameters
      this._lifiService.searchTokensLiFi(searchQuery.trim() || undefined, 100, this.sortBy, targetChainId)
        .subscribe({
          next: (response: any) => {
            // LiFi API returns { tokens: { [chainId]: Token[] } } format
            let allTokens: any[] = [];
            
            if (response.tokens) {
              // Flatten all tokens from all chains
              Object.values(response.tokens).forEach((chainTokens: any) => {
                if (Array.isArray(chainTokens)) {
                  allTokens = allTokens.concat(chainTokens);
                }
              });
            }

            // Filter by selected chain if specified (additional filtering for safety)
            if (targetChainId) {
              // Map backend chain ID to LiFi chain ID for filtering
              const lifiChainId = this._lifiService.getLifiChainId(targetChainId);
              allTokens = allTokens.filter((token: any) => token.chainId === lifiChainId);
            }

            let processedTokens = allTokens.map((token: any) => ({
              address: token.address,
              chainId: targetChainId, // Use backend chain ID instead of LiFi chain ID
              symbol: token.symbol,
              name: token.name,
              decimals: token.decimals,
              logoURI: token.logoURI,
              priceUSD: this.formatPrice(token.priceUSD),
              marketCapUSD: token.marketCapUSD,
              volumeUSD24H: token.volumeUSD24H,
              verified: token.verified || false
            }));

            // Apply client-side filtering like the widget
            processedTokens = this.filterTokens(processedTokens, searchQuery);

            // Filter verified tokens if enabled
            if (this.showVerifiedOnly) {
              processedTokens = processedTokens.filter((token: any) => token.verified);
            }

            // Sort tokens by the selected criteria
            processedTokens = this.sortTokens(processedTokens);

            this.tokens = processedTokens;
            this.isLoading = false;
            this.hasSearched = true;
            this._ref.markForCheck();
          },
          error: (error: any) => {
            console.error('Error searching tokens with LiFi API:', error);
            // Fallback to our backend API
            this.searchTokensFallback(query, chainId);
          }
        });
    }

  private searchTokensFallback(query: string = '', chainId?: number): void {
    const searchChainId = chainId || this.selectedChain.id;
    const searchQuery = query || this.searchQuery;
    const chainName = this._lifiService.getChainName(searchChainId);

    // Fallback to our backend API
    this._lifiService.searchTokens(chainName, searchQuery.trim() || undefined, 1000, 0, this.sortBy)
      .subscribe({
        next: (response: any) => {
          let processedTokens = response.map((token: any) => ({
            address: token.address,
            chainId: token.chainId,
            symbol: token.symbol,
            name: token.name,
            decimals: token.decimals,
            logoURI: token.logoURI,
            priceUSD: this.formatPrice(token.priceUSD),
            marketCapUSD: token.marketCapUSD,
            volumeUSD24H: token.volumeUSD24H,
            verified: token.verified || false
          }));

          // Apply client-side filtering like the widget
          processedTokens = this.filterTokens(processedTokens, searchQuery);

          // Filter verified tokens if enabled
          if (this.showVerifiedOnly) {
            processedTokens = processedTokens.filter((token: any) => token.verified);
          }

          // Sort tokens by the selected criteria
          processedTokens = this.sortTokens(processedTokens);

          this.tokens = processedTokens;
          this.isLoading = false;
          this.hasSearched = true;
          this._ref.markForCheck();
        },
        error: (error: any) => {
          console.error('Error searching tokens:', error);
          this.tokens = [];
          this.isLoading = false;
          this.hasSearched = true;
          this._ref.markForCheck();
        }
      });
  }

  private filterTokens(tokens: any[], searchQuery: string): any[] {
    if (!searchQuery || !searchQuery.trim()) {
      return tokens;
    }

    const searchLowerCase = searchQuery.toLowerCase().trim();
    
    return tokens.filter((token: any) => {
      // Search in symbol, name, and address like the widget
      return (
        token.symbol?.toLowerCase().includes(searchLowerCase) ||
        token.name?.toLowerCase().includes(searchLowerCase) ||
        token.address?.toLowerCase().includes(searchLowerCase)
      );
    });
  }

  private formatPrice(price: string | number): string {
    if (!price) return '0.00';
    
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    
    // Handle extremely large numbers that might be errors
    if (numPrice > 1e12) {
      return '0.00';
    }
    
    if (numPrice < 0.01) {
      return numPrice.toFixed(6);
    } else if (numPrice < 1) {
      return numPrice.toFixed(4);
    } else {
      return numPrice.toFixed(2);
    }
  }

  private sortTokens(tokens: any[]): any[] {
    return tokens.sort((a, b) => {
      switch (this.sortBy) {
        case 'volume':
          // Handle large numbers properly
          const volumeA = this.parseNumber(a.volumeUSD24H) || 0;
          const volumeB = this.parseNumber(b.volumeUSD24H) || 0;
          return volumeB - volumeA;
        case 'marketCap':
          // Handle large numbers properly
          const marketCapA = this.parseNumber(a.marketCapUSD) || 0;
          const marketCapB = this.parseNumber(b.marketCapUSD) || 0;
          return marketCapB - marketCapA;
        case 'name':
          return a.symbol.localeCompare(b.symbol);
        default:
          return 0;
      }
    });
  }

  private parseNumber(value: any): number {
    if (!value) return 0;
    
    const num = typeof value === 'string' ? parseFloat(value) : value;
    
    // Handle extremely large numbers that might be errors
    if (num > 1e12 || !isFinite(num)) {
      return 0;
    }
    
    return num;
  }

  onSortChange(sortBy: 'volume' | 'marketCap' | 'name'): void {
    this.sortBy = sortBy;
    this.searchTokens();
  }

  onVerifiedToggle(): void {
    this.showVerifiedOnly = !this.showVerifiedOnly;
    this.searchTokens();
  }

  formatNumber(value: number): string {
    if (!value || value === 0) return '0';
    
    // Handle extremely large numbers that might be errors
    if (value > 1e12 || !isFinite(value)) {
      return '0';
    }
    
    if (value >= 1e9) {
      return (value / 1e9).toFixed(1) + 'B';
    } else if (value >= 1e6) {
      return (value / 1e6).toFixed(1) + 'M';
    } else if (value >= 1e3) {
      return (value / 1e3).toFixed(1) + 'K';
    } else {
      return value.toFixed(0);
    }
  }

  onTokenSelect(token: Token): void {
    this._bottomSheetRef.dismiss({
      token,
      chain: this.selectedChain
    });
  }

  onClose(): void {
    this._bottomSheetRef.dismiss();
  }

  getChainLogo(chainId: number): string {
    const chain = this.availableChains.find(c => c.id === chainId);
    return chain?.logoURI || '';
  }

  getChainName(chainId: number): string {
    const chain = this.availableChains.find(c => c.id === chainId);
    return chain?.name || '';
  }
}
