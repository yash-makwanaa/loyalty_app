import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToolComponent } from '../tool-component/tool.component';
import { WalletBalance, WalletTokens } from 'src/app/core/interfaces/user';
import { CommonModule, NgFor } from '@angular/common';
import {
  ChainConfig,
  ChainRegistryService,
} from 'src/app/views/connection/services/chain-registry.service';

@Component({
  selector: 'app-wallet-balance',
  imports: [NgFor, CommonModule],
  templateUrl: './wallet-balance.component.html',
  styleUrl: './wallet-balance.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WalletBalanceComponent extends ToolComponent<WalletBalance> {
  private _chainRegistryService = inject(ChainRegistryService);
  chains: ChainConfig[] = [];

  ngOnInit() {
    const map = this._chainRegistryService.getChainMap();
    if (!map) return;
    this.chains = Object.values(map);
  }
  get filteredItems(): WalletBalance[] {
    return (this.items || []).filter(
      (item) => Array.isArray(item.tokens) && item.tokens.length > 0,
    );
  }

  getChainIcon(chainId?: string): string {
    if (!this.chains || !chainId) return 'assets/images/icons/ic_unknown_ticker.svg';

    const matchingChain = Object.values(this.chains).find((c) => String(c.id) === chainId);

    return matchingChain?.icon || 'assets/images/icons/ic_unknown_ticker.svg';
  }

  filterTokens(tokens: WalletTokens[]): WalletTokens[] {
    const MIN_USD = 0.01;
    return tokens.filter((token) => token.valueUSD >= MIN_USD);
  }
}
