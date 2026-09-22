import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Output,
} from '@angular/core';
import { HeaderComponent } from '../../../../../shared/components/element/header/header.component';
import { Router } from '@angular/router';
import { ResearchData, ResearchTokenService } from '../../../services/research-token.service';
import { CommonModule, DatePipe } from '@angular/common';
import { MarketInsightsService, MarketInsightData } from '../../../services/market-insights.service';

@Component({
  selector: 'app-research-token',
  imports: [HeaderComponent, CommonModule, DatePipe],
  templateUrl: './research-token.component.html',
  styleUrl: './research-token.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResearchTokenComponent {
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);
  private _researchTokenService = inject(ResearchTokenService);
  private _marketInsightsService = inject(MarketInsightsService);
  researches: ResearchData[] = [];
  predictions: MarketInsightData[] = [];
  openMenuId: string | null = null;
  isLoading = false;
  isLoadingPredictions = false;
  activeTab: 'tokens' | 'predictions' = 'tokens';

  toggleMenu(id: string): void {
    this.openMenuId = this.openMenuId === id ? null : id;
  }

  ngOnInit() {
    this.fetchResearch();
    this.fetchPredictions();
  }

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  openChats(): void {
    this._router.navigate(['ai/chats']);
  }


  fetchResearch() {
    this.isLoading = true;
    this._researchTokenService.getResearch().subscribe({
      next: (data) => {
        this.researches = Array.isArray(data) ? data : [];
        this.isLoading = false;
        this._ref.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this._ref.detectChanges();
      },
    });
  }

  fetchPredictions() {
    this.isLoadingPredictions = true;
    this._marketInsightsService.getInsights().subscribe({
      next: (data) => {
        this.predictions = Array.isArray(data) ? data : [];
        this.isLoadingPredictions = false;
        this._ref.detectChanges();
      },
      error: () => {
        this.isLoadingPredictions = false;
        this._ref.detectChanges();
      },
    });
  }

  setTab(tab: 'tokens' | 'predictions') {
    this.activeTab = tab;
    if (tab === 'predictions' && this.predictions.length === 0 && !this.isLoadingPredictions) {
      this.fetchPredictions();
    }
    this._ref.markForCheck();
  }

  navigateToSignalsReport(name: string, created_at: string, ticker: string): void {
    this._router.navigate(['ai/signals-report'], {
      queryParams: {
        ticker,
      },
    });
  }

  navigateToTokenReport(research: ResearchData): void {
    this._router.navigate(['ai/report-detail'], {
      queryParams: {
        reportId: research.id,
        type: 'token',
      },
    });
  }

  navigateToMarketReport(pred: MarketInsightData): void {
    this._router.navigate(['ai/report-detail'], {
      queryParams: {
        reportId: pred.id,
        type: 'market',
      },
    });
  }

  deleteResearch(research: ResearchData): void {
    this._researchTokenService.deleteResearch(research.id).subscribe({
      next: () => {
        this.researches = this.researches.filter((r) => r.id !== research.id);
        this.openMenuId = null;
        this._ref.markForCheck();
      },
    });
  }

  retryResearch(research: ResearchData): void {
    this._router.navigate(['ai/create-research'], {
      queryParams: {
        retry: true,
        name: research.name,
        ticker: research.ticker,
        address: research.address,
        chain: research.chain || '',
      },
    });
  }

  deletePrediction(pred: MarketInsightData): void {
    this._marketInsightsService.deleteInsight(pred.id).subscribe({
      next: () => {
        this.predictions = this.predictions.filter((p) => p.id !== pred.id);
        this.openMenuId = null;
        this._ref.markForCheck();
      },
    });
  }

  retryPrediction(pred: MarketInsightData): void {
    // For now, just refresh the predictions
    this.fetchPredictions();
  }

  closeMenu(): void {
    this.openMenuId = null;
  }

  // Extract title from prediction summary
  getPredictionTitle(pred: MarketInsightData): string {
    if (pred.title) {
      return this.truncateTitle(pred.title);
    }
    
    if (pred.summary) {
      // Look for "Title:**" pattern in the summary
      const titleMatch = pred.summary.match(/Title:\*\*\s*(.+?)(?:\n|$)/);
      if (titleMatch && titleMatch[1]) {
        return this.truncateTitle(titleMatch[1].trim());
      }
    }
    
    return 'Prediction insight';
  }

  // Truncate title if too long
  private truncateTitle(title: string, maxLength: number = 60): string {
    if (title.length <= maxLength) {
      return title;
    }
    return title.substring(0, maxLength).trim() + '...';
  }
}
