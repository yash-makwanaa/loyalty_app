import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { SocialTradingService, ActivityFeed, Group, GroupsResponse } from 'src/app/core/services/social-trading.service';
import { PolymarketService, PolymarketMarket } from 'src/app/views/ai/services/polymarket.service';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';

// Extended type for enriched activities
type EnrichedActivityFeed = ActivityFeed & { market?: PolymarketMarket };

@Component({
  selector: 'app-activity',
  templateUrl: './activity.component.html',
  styleUrls: ['./activity.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, HeaderComponent, BottomNavigationComponent],
})
export class ActivityComponent implements OnInit {
  private _router = inject(Router);
  private _socialTradingService = inject(SocialTradingService);
  private _polymarketService = inject(PolymarketService);

  activities = signal<ActivityFeed[]>([]);
  enrichedActivities = signal<EnrichedActivityFeed[]>([]);
  groups = signal<Group[]>([]);
  selectedGroupId = signal<string | null>(null);
  selectedGroupName = signal<string>('All');
  selectedLabel = signal<string | null>(null);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');
  
  // Category filters
  categoryFilters = ['All', 'Sports', 'Politics', 'Crypto', 'Tech', 'Culture', 'World', 'Economy', 'Trump', 'Mentions', 'Weather'];

  ngOnInit() {
    this.loadUserGroups();
    this.loadActivities();
  }

  loadUserGroups() {
    this._socialTradingService.getMyGroups().subscribe({
      next: (response: GroupsResponse) => {
        this.groups.set(response.groups);
        // Set "All" as first option, then user's groups
        this.selectedGroupName.set('All');
      },
      error: (error: any) => {
        console.error('Error loading user groups:', error);
      },
    });
  }

  loadActivities(groupId?: string, label?: string) {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this._socialTradingService.getFeed(groupId, label).subscribe({
      next: (response) => {
        this.activities.set(response.activities);
        // Enrich activities with market data
        this.enrichActivitiesWithMarketData(response.activities);
      },
      error: (error) => {
        this.errorMessage.set(error.message || 'Failed to load activities');
        this.isLoading.set(false);
      },
    });
  }

  enrichActivitiesWithMarketData(activities: ActivityFeed[]) {
    // If activities already have metadata with marketTitle, we can use that
    // Otherwise, try to fetch market details from Polymarket API
    
    // Get unique market IDs/conditionIds from activities that don't have metadata
    const activitiesNeedingMarketData = activities.filter(
      a => a.marketId && !a.metadata?.marketTitle
    );
    
    const marketIds = [...new Set(activitiesNeedingMarketData.map(a => a.marketId!))];
    
    if (marketIds.length === 0) {
      // All activities have metadata or no market IDs, just set activities as-is
      this.enrichedActivities.set(activities.map(a => ({ ...a })));
      this.isLoading.set(false);
      return;
    }

    // Fetch market details for all unique market IDs in parallel
    const marketRequests = marketIds.map(marketId =>
      this._polymarketService.getMarketById(marketId).pipe(
        catchError(() => of(null)) // Return null if market fetch fails
      )
    );

    forkJoin(marketRequests).subscribe({
      next: (markets) => {
        // Create a map of marketId -> market
        const marketMap = new Map<string, PolymarketMarket>();
        marketIds.forEach((marketId, index) => {
          if (markets[index]) {
            marketMap.set(marketId, markets[index]!);
          }
        });

        // Enrich activities with market data
        const enriched = activities.map(activity => ({
          ...activity,
          // Use fetched market data if available, otherwise activity already has metadata
          market: activity.marketId && !activity.metadata?.marketTitle 
            ? marketMap.get(activity.marketId) 
            : undefined,
        }));

        this.enrichedActivities.set(enriched);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error fetching market data:', error);
        // Still show activities even if market fetch fails - they may have metadata
        this.enrichedActivities.set(activities.map(a => ({ ...a })));
        this.isLoading.set(false);
      },
    });
  }

  selectGroup(group: Group | null) {
    if (!group) {
      // "All" selected
      this.selectedGroupId.set(null);
      this.selectedGroupName.set('All');
      this.loadActivities(undefined, this.selectedLabel() || undefined);
    } else {
      this.selectedGroupId.set(group.id);
      this.selectedGroupName.set(group.name);
      this.loadActivities(group.id, this.selectedLabel() || undefined);
    }
  }
  
  selectLabel(label: string) {
    if (label === 'All') {
      this.selectedLabel.set(null);
    } else {
      this.selectedLabel.set(label);
    }
    this.loadActivities(this.selectedGroupId() || undefined, this.selectedLabel() || undefined);
  }
  
  navigateToMarket(activity: EnrichedActivityFeed) {
    // Navigate to market detail page similar to positions page
    if (activity.marketId) {
      this._router.navigate(['ai/market-info'], { queryParams: { marketId: activity.marketId } });
    } else if (activity.metadata?.conditionId) {
      // If we have conditionId, we might need to map it to marketId
      // For now, try using conditionId as marketId
      this._router.navigate(['ai/market-info'], { queryParams: { marketId: activity.metadata.conditionId } });
    }
  }

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  formatDate(dateString: string | Date | undefined): string {
    if (!dateString) return 'Unknown';
    
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      
      if (isNaN(date.getTime())) {
        return 'Unknown';
      }
      
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;

      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (error) {
      console.error('Error formatting date:', error, dateString);
      return 'Unknown';
    }
  }

  getActivityIcon(activityType: string): string {
    switch (activityType) {
      case 'order':
        return '📋';
      case 'trade':
        return '💱';
      case 'position_closed':
        return '✅';
      default:
        return '📊';
    }
  }

  getPredictionOutcome(activity: EnrichedActivityFeed): string {
    // First try to use outcome from activity metadata
    if (activity.outcome) {
      return activity.outcome;
    }
    
    // Fallback to market data if available
    if (activity.market && activity.market.outcomes) {
      const outcomes = Array.isArray(activity.market.outcomes) 
        ? activity.market.outcomes 
        : JSON.parse(activity.market.outcomes as string);
      
      // For buy action, show the outcome being bought
      // For sell action, show the outcome being sold
      // Default to first outcome if we can't determine
      if (activity.action === 'buy' && outcomes.length > 0) {
        return outcomes[0];
      } else if (activity.action === 'sell' && outcomes.length > 1) {
        return outcomes[1];
      }
      return outcomes[0] || 'Unknown';
    }
    
    // Fallback to metadata
    if (activity.metadata?.marketTitle) {
      return activity.metadata.marketTitle;
    }
    
    return 'Unknown';
  }

  getPredictionPrice(activity: EnrichedActivityFeed): string {
    // First try to use outcomePrice from metadata
    if (activity.metadata?.outcomePrice !== undefined) {
      return (activity.metadata.outcomePrice * 100).toFixed(1);
    }
    
    // Fallback to activity price
    if (activity.price !== undefined) {
      return (activity.price * 100).toFixed(1);
    }
    
    // Fallback to market data if available
    if (activity.market && activity.market.outcomePrices) {
      const prices = Array.isArray(activity.market.outcomePrices)
        ? activity.market.outcomePrices
        : JSON.parse(activity.market.outcomePrices as string);
      
      // For buy action, show the price of the outcome being bought
      // For sell action, show the price of the outcome being sold
      if (activity.action === 'buy' && prices.length > 0) {
        return (parseFloat(prices[0]) * 100).toFixed(1);
      } else if (activity.action === 'sell' && prices.length > 1) {
        return (parseFloat(prices[1]) * 100).toFixed(1);
      }
      return prices[0] ? (parseFloat(prices[0]) * 100).toFixed(1) : '0.0';
    }
    
    return '0.0';
  }

  calculateValue(activity: EnrichedActivityFeed): string {
    // First try to use valueInUSD from metadata
    if (activity.metadata?.valueInUSD !== undefined) {
      return activity.metadata.valueInUSD.toFixed(2);
    }
    
    // Fallback to calculating from amount and price
    if (activity.amount && activity.price) {
      return (activity.amount * activity.price).toFixed(2);
    }
    
    // If we have outcomePrice from metadata
    if (activity.amount && activity.metadata?.outcomePrice !== undefined) {
      return (activity.amount * activity.metadata.outcomePrice).toFixed(2);
    }
    
    // If we have market data and amount, calculate from outcome price
    if (activity.market && activity.amount && activity.market.outcomePrices) {
      const prices = Array.isArray(activity.market.outcomePrices)
        ? activity.market.outcomePrices
        : JSON.parse(activity.market.outcomePrices as string);
      const price = activity.action === 'buy' && prices[0] 
        ? parseFloat(prices[0]) 
        : (activity.action === 'sell' && prices[1] ? parseFloat(prices[1]) : 0);
      return (activity.amount * price).toFixed(2);
    }
    
    return '0.00';
  }
}

