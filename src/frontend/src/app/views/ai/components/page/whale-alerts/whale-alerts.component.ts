import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  Input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { BottomSheetFilterComponent } from '../../elements/bottom-sheet-filter/bottom-sheet-filter.component';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { WhaleAlert, WhaleAlertsService } from '../../../services/whale-alerts.service';
import { formatDistanceToNow } from 'date-fns';
import { Router } from '@angular/router';
import { AblyService } from 'src/app/shared/services/ably.service';
import { InboundMessage, messageCallback } from 'ably';
import { AppState } from '@capacitor/app';
import { Store } from '@ngrx/store';
import { getWhaleTxSuccess } from '../../../state/whale-tx.actions';
import { FEATURE_NAME } from '../../../services/whale-alerts-handler.service';
import { selectWhaleAlerts } from '../../../state/whale-tx.selector';
import {
  ChainConfig,
  ChainRegistryService,
} from 'src/app/views/connection/services/chain-registry.service';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';

@Component({
  selector: 'app-wahle-alerts',
  imports: [CommonModule, BottomNavigationComponent],
  templateUrl: './whale-alerts.component.html',
  styleUrl: './whale-alerts.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WhaleAlertsComponent {
  private _ref = inject(ChangeDetectorRef);
  private _route = inject(Router);
  private _whaleAlertsService = inject(WhaleAlertsService);
  private _ablyService = inject(AblyService);
  private _store = inject(Store<AppState>);
  private _chainRegistryService = inject(ChainRegistryService);
  ablyListener?: messageCallback<InboundMessage>;
  feedItems: WhaleAlert[] = [];
  chains: ChainConfig[] = [];
  filters = {
    transactionType: 'All',
    timePeriod: 'All Time',
    chain: 'All chains',
  };
  topic = 'common:whale-txs';
  limit = 10;
  offset = 0;
  isLoading = false;
  allLoaded = false;
  @Input() perps = false;
  constructor(private bottomSheet: MatBottomSheet) {}

  async ngOnInit(): Promise<void> {
    const map = this._chainRegistryService.getChainMap();
    if (!map) return;

    this.chains = Object.values(map);
    this._whaleAlertsService.getWhaleAlerts(10, 0, this.filters.chain).subscribe((alerts) => {
      this._store.dispatch(getWhaleTxSuccess({ messages: alerts }));
    });

    this._store.select(selectWhaleAlerts).subscribe((alerts) => {
      this.feedItems = this.applyFilters(alerts);
      this._ref.markForCheck();
    });

    await this._ablyService.connect();
    this.ablyListener = await this._ablyService.subscribe(this.topic, FEATURE_NAME);
  }

  openFilter(type: 'transactionType' | 'timePeriod' | 'chain') {
    const filterOptions = {
      transactionType: {
        title: 'Select Transaction',
        options: [
          { label: 'Buys', subLabel: 'Buy transactions', value: 'Buys' },
          { label: 'Sells', subLabel: 'Sell transactions', value: 'Sells' },
          { label: 'All', subLabel: 'All transactions', value: 'All' },
        ],
        selected: this.filters.transactionType,
      },
      timePeriod: {
        title: 'Select Time period',
        options: [
          { label: '1 Hour', subLabel: 'Transactions in the last 1 hour', value: '1 h' },
          { label: '4 Hours', subLabel: 'Transactions in the last 4 hours', value: '4 h' },
          { label: '24 Hours', subLabel: 'Transactions in the last 24 hours', value: '24 h' },
          { label: 'All Time', subLabel: 'All transactions', value: 'All Time' },
        ],
        selected: this.filters.timePeriod,
      },
      chain: {
        title: 'Select Chain',
        options: [
          ...this.chains.map((chain) => ({
            label: chain.displayName,
            value: chain.birdeye, // Use birdeye slug (lowercase) to match backend data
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

        // If chain filter changed, refetch data from API
        if (type === 'chain') {
          this.refreshData();
        } else {
          // For other filters, just apply client-side filtering
          this._store
            .select(selectWhaleAlerts)
            .subscribe((alerts) => {
              this.feedItems = this.applyFilters(alerts);
              this._ref.markForCheck();
            })
            .unsubscribe();
        }
      }
    });
  }

  refreshData(): void {
    // Reset pagination and clear existing data
    this.offset = 0;
    this.allLoaded = false;
    this.feedItems = [];
    
    // Fetch new data with current chain filter
    this._whaleAlertsService.getWhaleAlerts(this.limit, this.offset, this.filters.chain).subscribe({
      next: (alerts: WhaleAlert[]) => {
        if (alerts.length === 0) {
          this.allLoaded = true;
        } else {
          const sorted = alerts.sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
          );
          this.feedItems = this.applyFilters(sorted);
          this.offset += this.limit;
        }
        this._ref.markForCheck();
      },
      error: () => {
        console.error('Error fetching whale alerts');
      },
    });
  }

  fetchWhaleAlerts(): void {
    if (this.isLoading || this.allLoaded) return;
    this.isLoading = true;

    this._whaleAlertsService.getWhaleAlerts(this.limit, this.offset, this.filters.chain).subscribe({
      next: (alerts: WhaleAlert[]) => {
        if (alerts.length === 0) {
          this.allLoaded = true;
        } else {
          const sorted = alerts.sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
          );
          this.feedItems = [...this.feedItems, ...this.applyFilters(sorted)];
          this.offset += this.limit;
        }

        this.isLoading = false;
        this._ref.markForCheck();
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  getRelativeTime(dateStr: string): string {
    const raw = formatDistanceToNow(new Date(dateStr), { addSuffix: true });
    return raw.replace(/^about /, '').replace(/^less than /, '');
  }

  private applyFilters(alerts: WhaleAlert[]): WhaleAlert[] {
    return alerts.filter((alert) => {
      const chainMatch = this.perps
        ? alert.chain.toLowerCase() === 'base'
        : this.filters.chain === 'All chains' ||
          alert.chain.toLowerCase() === this.filters.chain.toLowerCase();

      const transactionMatch =
        this.filters.transactionType === 'All' ||
        (this.filters.transactionType === 'Buys' && alert.action === 'buy') ||
        (this.filters.transactionType === 'Sells' && alert.action === 'sell');

      const now = new Date().getTime();
      const created = new Date(alert.created_at).getTime();
      const hoursDiff = (now - created) / (1000 * 60 * 60);

      let timeMatch = true;
      if (this.filters.timePeriod === '1 h') timeMatch = hoursDiff <= 1;
      else if (this.filters.timePeriod === '4 h') timeMatch = hoursDiff <= 4;
      else if (this.filters.timePeriod === '24 h') timeMatch = hoursDiff <= 24;
      else if (this.filters.timePeriod === 'All Time' || !this.filters.timePeriod) timeMatch = true;

       return this.perps ? chainMatch : (chainMatch && transactionMatch && timeMatch);
    });
  }

  goToTokenDetails(alert: WhaleAlert): void {
    const tokenTicker = alert.to_token.ticker;
    const tokenAddress = alert.to_token.address;
    const name = alert.to_token.name;

    const chainConfig = Object.values(this.chains || {}).find(
      (config) => config.birdeye === alert.chain.toLowerCase(),
    );
    const chain = chainConfig?.birdeye;

    if (tokenTicker && tokenAddress) {
      this._route.navigate(['ai/token-description'], {
        queryParams: {
          chain,
          tokenTicker,
          tokenAddress,
          name,
        },
      });
    }
  }

  getTxLink(txHash: string, chain: string): string | undefined {
    const url = this.chains.find((c) => c.birdeye?.toLowerCase() === chain.toLowerCase());
    return url?.explorer ? `${url.explorer}${txHash}` : undefined;
  }

  openTxLink(txHash: string, chain: string): void {
    const url = this.getTxLink(txHash, chain);

    setTimeout(() => {
      if (url) {
        window.open(url, '_blank');
      }
    });
  }

  openProfile(): void {
    this._route.navigate(['connection/profile']);
  }

  ngOnDestroy(): void {
    if (this.ablyListener) {
      this._ablyService.disconnect(this.topic, this.ablyListener);
    }
  }

  onScrollFetchMore(event: any): void {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    const nearBottom = scrollHeight - scrollTop <= clientHeight + 200;

    if (nearBottom && !this.isLoading && !this.allLoaded) {
      this.fetchWhaleAlerts();
    }
  }
}
