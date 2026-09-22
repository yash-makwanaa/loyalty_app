import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../../../../shared/components/element/header/header.component';
import { ResearchTokenService, ResearchData } from '../../../services/research-token.service';
import { MarketInsightsService, MarketInsightData } from '../../../services/market-insights.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-report-detail',
  standalone: true,
  imports: [CommonModule, HeaderComponent],
  templateUrl: './report-detail.component.html',
  styleUrls: ['./report-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportDetailComponent implements OnInit, OnDestroy {
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);
  private _researchService = inject(ResearchTokenService);
  private _marketInsightsService = inject(MarketInsightsService);
  private _destroy$ = new Subject<void>();

  report: ResearchData | MarketInsightData | null = null;
  reportType: 'token' | 'market' = 'token';
  isLoading = true;
  error: string | null = null;

  ngOnInit(): void {
    this._route.queryParams
      .pipe(takeUntil(this._destroy$))
      .subscribe((params) => {
        const reportId = params['reportId'];
        this.reportType = params['type'] || 'token';
        
        if (reportId) {
          this.loadReport(reportId);
        } else {
          this.error = 'No report ID provided';
          this.isLoading = false;
          this._ref.markForCheck();
        }
      });
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  private loadReport(reportId: string): void {
    this.isLoading = true;
    this.error = null;
    this._ref.markForCheck();

    if (this.reportType === 'token') {
      this._researchService.getResearch()
        .pipe(takeUntil(this._destroy$))
        .subscribe({
          next: (data: ResearchData[]) => {
            this.report = data.find(r => r.id === reportId) || null;
            this.isLoading = false;
            if (!this.report) {
              this.error = 'Report not found';
            }
            this._ref.markForCheck();
          },
          error: (err) => {
            console.error('Error loading token report:', err);
            this.error = 'Failed to load report. Please try again.';
            this.isLoading = false;
            this._ref.markForCheck();
          }
        });
    } else {
      this._marketInsightsService.getInsights()
        .pipe(takeUntil(this._destroy$))
        .subscribe({
          next: (data: MarketInsightData[]) => {
            this.report = data.find(r => r.id === reportId) || null;
            this.isLoading = false;
            if (!this.report) {
              this.error = 'Report not found';
            }
            this._ref.markForCheck();
          },
          error: (err) => {
            console.error('Error loading market insight:', err);
            this.error = 'Failed to load report. Please try again.';
            this.isLoading = false;
            this._ref.markForCheck();
          }
        });
    }
  }

  getReportTitle(): string {
    if (!this.report) return 'Report';
    
    if (this.reportType === 'token') {
      return 'Token report';
    } else {
      return 'Prediction report';
    }
  }

  // Extract title from prediction summary
  private getPredictionTitle(pred: MarketInsightData): string {
    if (pred.title) {
      return pred.title;
    }
    
    if (pred.summary) {
      // Look for "Title:**" pattern in the summary
      const titleMatch = pred.summary.match(/Title:\*\*\s*(.+?)(?:\n|$)/);
      if (titleMatch && titleMatch[1]) {
        return titleMatch[1].trim();
      }
    }
    
    return 'Prediction insight';
  }

  getReportSummary(): string {
    if (!this.report) return '';
    
    if (this.reportType === 'token') {
      return (this.report as ResearchData).summary;
    } else {
      return (this.report as MarketInsightData).summary;
    }
  }

  getReportContent(): string {
    if (!this.report) return '';
    
    if (this.reportType === 'token') {
      return (this.report as ResearchData).extraInfo || (this.report as ResearchData).summary;
    } else {
      // For market insights, only show the summary, not the raw podcast data
      return (this.report as MarketInsightData).summary;
    }
  }

  getFormattedSummary(): string {
    if (!this.report || this.reportType !== 'market') return '';
    
    const summary = (this.report as MarketInsightData).summary;
    if (!summary) return '';

    // Convert markdown to HTML for better display
    return summary
      .replace(/### (.*?)\n/g, '<h3 class="summary-h3">$1</h3>')
      .replace(/## (.*?)\n/g, '<h2 class="summary-h2">$1</h2>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="summary-bold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="summary-italic">$1</em>')
      .replace(/\n\n/g, '</p><p class="summary-paragraph">')
      .replace(/\n/g, '<br>')
      .replace(/^/, '<p class="summary-paragraph">')
      .replace(/$/, '</p>');
  }

  getReportDate(): string {
    if (!this.report) return '';
    return this.report.created_at;
  }

  getReportStatus(): string {
    if (!this.report) return 'unknown';
    return this.report.status || 'completed';
  }

  isReportCompleted(): boolean {
    return this.getReportStatus() === 'completed';
  }

  isReportFailed(): boolean {
    return this.getReportStatus() === 'failed';
  }

  isReportInProgress(): boolean {
    return this.getReportStatus() === 'in_progress';
  }

  // Token report specific methods
  getRecommendation(): string | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).recommendation || null;
    }
    return null;
  }

  getHeadline(): string | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).headline || null;
    }
    return null;
  }

  getCurrentPrice(): string | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).current_price || null;
    }
    return null;
  }

  getPriceChange24h(): string | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).price_change24h || null;
    }
    return null;
  }

  getEntryPrice(): string | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).entry_price || null;
    }
    return null;
  }

  getTargetPrice(): string | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).target_price || null;
    }
    return null;
  }

  getStopLoss(): string | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).stop_loss || null;
    }
    return null;
  }

  getThesis(): Array<{title: string; description: string; id: string}> | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).thesis || null;
    }
    return null;
  }

  getConfidence(): number | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).confidence || null;
    }
    return null;
  }

  getDuration(): string | null {
    if (this.reportType === 'token' && this.report) {
      return (this.report as ResearchData).duration || null;
    }
    return null;
  }

}
