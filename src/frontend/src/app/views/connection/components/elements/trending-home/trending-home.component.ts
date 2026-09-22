import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Token, TokenService } from 'src/app/views/ai/services/token.service';
import { ChainConfig, ChainRegistryService } from '../../../services/chain-registry.service';

@Component({
  selector: 'app-trending-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './trending-home.component.html',
  styleUrl: './trending-home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrendingHomeComponent implements OnInit, OnDestroy {
  private readonly _tokenService = inject(TokenService);
  private readonly _ref = inject(ChangeDetectorRef);
  private readonly _router = inject(Router);
  private readonly _chainRegistryService = inject(ChainRegistryService);
  private readonly _destroy$ = new Subject<void>();
  
  tokens: Token[] = [];
  chains: ChainConfig[] = [];
  isLoading = false;
  error: string | null = null;

  ngOnInit(): void {
    this.loadTrendingTokens();
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  private loadTrendingTokens(): void {
    this.isLoading = true;
    this.error = null;
    
    const map = this._chainRegistryService.getChainMap();
    if (map) {
      this.chains = Object.values(map);
    }
    
    this._tokenService.getTrendingTokens('solana', 6, 0)
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (tokens) => {
          this.tokens = (tokens || []).slice(0, 6);
          this.isLoading = false;
          this.error = null;
          this._ref.markForCheck();
        },
        error: (error) => {
          console.error('Error fetching trending tokens:', error);
          this.isLoading = false;
          this.error = 'Failed to load trending tokens. Please try again.';
          this._ref.markForCheck();
        }
      });
  }

  openMarkets(): void {
    this._router.navigate(['ai/market-page']);
  }

  openToken(token: Token): void {
    if (!this.isValidToken(token)) {
      console.warn('Invalid token data:', token);
      return;
    }

    const selectedChain = this.chains.find(
      (chain) => chain.displayName.toLowerCase() === 'solana'
    );
    const chain = selectedChain?.birdeye || 'solana';

    this._router.navigate(['ai/token-description'], {
      queryParams: { 
        chain, 
        tokenTicker: token.symbol, 
        tokenAddress: token.address, 
        name: token.name 
      },
    });
  }

  onKeyDown(event: KeyboardEvent, token: Token): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openToken(token);
    }
  }

  retry(): void {
    this.loadTrendingTokens();
  }

  private isValidToken(token: Token): boolean {
    return !!(token?.symbol && token?.address);
  }

  trackByToken(index: number, token: Token): string {
    return token.address || token.symbol || index.toString();
  }
}


