import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  inject,
  ChangeDetectorRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { NewsFeedService, NewsFeedItem } from '../../../services/news-feed.service';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-news-feed',
  standalone: true,
  imports: [CommonModule, HeaderComponent],
  templateUrl: './news-feed.component.html',
  styleUrl: './news-feed.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsFeedComponent implements OnInit {
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);
  private _newsFeedService = inject(NewsFeedService);
  private _authService = inject(AuthService);

  newsItems: NewsFeedItem[] = [];
  isLoading = false;
  allLoaded = false;
  limit = 20; // Increased limit to get more data initially
  offset = 0;

  ngOnInit(): void {
    this.loadNewsFeed();
    // Check if we need more data after initial load
    setTimeout(() => this.checkAndLoadMore(), 1000);
  }

  loadNewsFeed(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this._ref.markForCheck();

    this._newsFeedService.getCryptoFeed(this.limit, this.offset).subscribe({
      next: (data) => {
        if (data.length === 0) {
          this.allLoaded = true;
        } else {
          // Deduplicate news items based on title
          console.log('Before deduplication:', data.length, 'items');
          const deduplicatedData = this.deduplicateNewsItems(data);
          console.log('After deduplication:', deduplicatedData.length, 'items');
          
          // Only add items if we have new unique items
          if (deduplicatedData.length > 0) {
            this.newsItems = [...this.newsItems, ...deduplicatedData];
            // Final deduplication of the entire array to be safe
            this.newsItems = this.deduplicateEntireArray(this.newsItems);
          }
          
          // Always increment offset to get next batch
          this.offset += this.limit;
          
          // If we got very few items after deduplication, try to load more
          if (deduplicatedData.length < 3 && !this.allLoaded) {
            console.log('Got few items after deduplication, loading more...');
            setTimeout(() => this.loadNewsFeed(), 100);
            return; // Don't set loading to false yet
          }
        }
        this.isLoading = false;
        this._ref.markForCheck();
      },
      error: (err) => {
        this._authService.handleError(err);
        this.isLoading = false;
        this._ref.markForCheck();
      },
    });
  }

  private deduplicateNewsItems(newItems: NewsFeedItem[]): NewsFeedItem[] {
    // Get existing titles to avoid duplicates
    const existingTitles = new Set(this.newsItems.map(item => item.title.toLowerCase().trim()));
    console.log('Existing titles count:', existingTitles.size);
    
    // First deduplicate within the new batch itself
    const seenInBatch = new Set<string>();
    const deduplicatedNewItems = newItems.filter(item => {
      const normalizedTitle = item.title.toLowerCase().trim();
      if (seenInBatch.has(normalizedTitle)) {
        console.log('Duplicate found in batch:', normalizedTitle);
        return false; // Skip duplicate within the batch
      }
      seenInBatch.add(normalizedTitle);
      return true;
    });
    console.log('After batch deduplication:', deduplicatedNewItems.length, 'items');
    
    // Then filter out items with titles that already exist in the loaded items
    const finalItems = deduplicatedNewItems.filter(item => {
      const normalizedTitle = item.title.toLowerCase().trim();
      const isDuplicate = existingTitles.has(normalizedTitle);
      if (isDuplicate) {
        console.log('Duplicate found with existing:', normalizedTitle);
      }
      return !isDuplicate;
    });
    console.log('Final items after full deduplication:', finalItems.length, 'items');
    
    return finalItems;
  }

  private deduplicateEntireArray(items: NewsFeedItem[]): NewsFeedItem[] {
    const seen = new Set<string>();
    return items.filter(item => {
      const normalizedTitle = item.title.toLowerCase().trim();
      if (seen.has(normalizedTitle)) {
        console.log('Removing duplicate from entire array:', normalizedTitle);
        return false;
      }
      seen.add(normalizedTitle);
      return true;
    });
  }

  private checkAndLoadMore(): void {
    // If we have very few items and haven't loaded all, try to load more
    if (this.newsItems.length < 5 && !this.allLoaded && !this.isLoading) {
      console.log('Few items available, loading more...');
      this.loadNewsFeed();
    }
  }

  getDomainFromUrl(url: string): string {
    try {
      const domain = new URL(url).hostname;
      return domain.replace('www.', '');
    } catch (error) {
      return 'Unknown Source';
    }
  }

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  openNewsItem(newsItem: NewsFeedItem): void {
    // Use the first keyword for market search
    if (newsItem.keywords && newsItem.keywords.length > 0) {
      const searchQuery = newsItem.keywords[0];
      this._router.navigate(['ai/market-search'], { 
        queryParams: { q: searchQuery } 
      });
    } else if (newsItem.link) {
      // Fallback to opening the news link if no keywords
      window.open(newsItem.link, '_blank');
    }
  }

  onScrollFetchMore(event: any): void {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    const nearBottom = scrollHeight - scrollTop <= clientHeight + 100; // Reduced threshold
    const scrollPercentage = (scrollTop / (scrollHeight - clientHeight)) * 100;

    console.log('Scroll info:', {
      scrollTop,
      scrollHeight,
      clientHeight,
      nearBottom,
      scrollPercentage: scrollPercentage.toFixed(1) + '%',
      isLoading: this.isLoading,
      allLoaded: this.allLoaded,
      currentItems: this.newsItems.length
    });

    if (nearBottom && !this.isLoading && !this.allLoaded) {
      console.log('Loading more news...');
      this.loadNewsFeed();
    }
  }
}
