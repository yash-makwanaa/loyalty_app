import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { BottomSheetFilterComponent } from '../../elements/bottom-sheet-filter/bottom-sheet-filter.component';
import { Token, TokenService } from '../../../services/token.service';
import {
  ChainConfig,
  ChainRegistryService,
} from 'src/app/views/connection/services/chain-registry.service';
import { FormatValuesPipe } from '../../../../../shared/pipes/format-values.pipe';

@Component({
  selector: 'app-tokens-page',
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    BottomNavigationComponent,
    FormatValuesPipe,
  ],
  templateUrl: './tokens-page.component.html',
  styleUrl: './tokens-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TokensPageComponent {
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);
  private _tokenService = inject(TokenService);
  private _chainRegistryService = inject(ChainRegistryService);
  chains: ChainConfig[] = [];
  isLoading = true;
  tabs = ['Trending tokens', 'Top Volume', 'Top Gainers'];
  tokens!: Token[];
  selectedTab = 'Trending tokens';
  filters = {
    timePeriod: '24 h',
    chain: 'Solana',
  };

  chainValueMap: Record<string, string> = {
    solana: 'SOL',
    Ethereum: 'ETH',
    Polygon: 'POLY',
    Arbitrum: 'ARB',
    BSC: 'BSC',
    Base: 'BAS',
  };
  constructor(private bottomSheet: MatBottomSheet) {}

  openProfile() {
    this._router.navigate(['connection/profile']);
  }

  selectTab(tab: string): void {
    this.selectedTab = tab;
    this.isLoading = true;
    if (tab === 'Trending tokens') {
      this.fetchTokens();
    } else if (tab === 'Top Volume') {
      this.fetchTopVolume();
    } else if (tab === 'Top Gainers') {
      this.fetchTopGainer();
    }
  }

  ngOnInit() {
    this.selectTab(this.selectedTab);
    const map = this._chainRegistryService.getChainMap();
    if (!map) return;

    this.chains = Object.values(map);
  }

  openFilter(type: 'timePeriod' | 'chain') {
    const filterOptions = {
      timePeriod: {
        title: 'Select Time period',
        options: [
          { label: '24 Hours', subLabel: 'Transactions in the last 24 hours', value: '24 h' },
        ],
        selected: this.filters.timePeriod,
      },
      chain: {
        title: 'Select Chain',
        options: [
          ...this.chains.map((chain) => ({
            label: chain.displayName,
            value: chain.displayName,
            icon: chain.icon,
          })),
          {
            label: 'All chains',
            value: 'All chains',
            icon: 'assets/images/icons/all-chains.svg',
          },
        ],
        selected: this.filters.chain,
      },
    };

    const ref = this.bottomSheet.open(BottomSheetFilterComponent, {
      data: filterOptions[type],
      panelClass: 'bottom-sheet-fit-content',
    });

    ref.afterDismissed().subscribe((selected) => {
      if (selected && selected !== this.filters[type]) {
        this.filters[type] = selected;
        this.selectTab(this.selectedTab);
      }
    });
  }

  fetchTokens() {
    const chain = this.getSelectedChainBirdeye();

    this._tokenService.getTrendingTokens(chain).subscribe({
      next: (tokens: Token[]) => {
        this.tokens = tokens;
        this.isLoading = false;
        this._ref.markForCheck();
      },
    });
  }

  fetchTopVolume() {
    const chain = this.getSelectedChainBirdeye();
    this._tokenService.getTopVolume(chain).subscribe({
      next: (tokens: Token[]) => {
        this.tokens = tokens;
        this.isLoading = false;
        this._ref.markForCheck();
      },
    });
  }

  fetchTopGainer() {
    const chain = this.getSelectedChainBirdeye();
    this._tokenService.getTopGainer(chain).subscribe({
      next: (tokens: Token[]) => {
        this.tokens = tokens;
        this.isLoading = false;
        this._ref.markForCheck();
      },
    });
  }

  getSelectedChainBirdeye(): string {
    if (this.filters.chain === 'All chains') return 'solana';
    const selected = this.chains.find(
      (c) => c.displayName.toLowerCase() === this.filters.chain.toLowerCase(),
    );
    return selected?.birdeye || 'solana';
  }

  goToTokenDetails(token: Token): void {
    const tokenTicker = token.symbol;
    const tokenAddress = token.address;
    const name = token.name;

    const selected = this.chains.find(
      (c) => c.displayName.toLowerCase() === this.filters.chain.toLowerCase(),
    );
    const chain = selected?.birdeye || 'solana';

    if (tokenTicker && tokenAddress) {
      this._router.navigate(['ai/token-description'], {
        queryParams: {
          chain,
          tokenTicker,
          tokenAddress,
          name,
        },
      });
    }
  }
}
