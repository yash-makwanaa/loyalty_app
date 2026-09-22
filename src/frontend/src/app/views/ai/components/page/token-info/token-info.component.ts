import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppState } from '@capacitor/app';
import { ofType } from '@ngrx/effects';
import { Store, ActionsSubject } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { LangEvent } from 'src/app/core/interfaces/user';
import { createThreadSuccess, createThread } from '../../../state/thread.actions';
import { FormatValuesPipe } from '../../../../../shared/pipes/format-values.pipe';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { CommonModule } from '@angular/common';
import { PerpsChartData, PerpsData, PerpsService } from '../../../services/perps.service';
import { v4 as uuidv4 } from 'uuid';
import { PerpsChartComponent } from '../perps-chart/perps-chart.component';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { PerpsOrderSheetComponent, PerpsOrderSheetData } from '../../elements/perps-order-sheet/perps-order-sheet.component';

@Component({
  selector: 'app-token-info',
  imports: [FormatValuesPipe, HeaderComponent, CommonModule, PerpsChartComponent],
  templateUrl: './token-info.component.html',
  styleUrl: './token-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TokenInfoComponent {
  private _ref = inject(ChangeDetectorRef);
  private _perpsService = inject(PerpsService);
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _bottomSheet = inject(MatBottomSheet);
  private _createThreadSubscription?: Subscription;
  private _actionsSubject = inject(ActionsSubject);
  private _store = inject(Store<AppState>);
  intervals = ['15m', '1h', '4h', '1d'];
  token: PerpsData | undefined;
  candles: PerpsChartData[] = [];
  selectedInterval: string = '1d';

  ngOnInit(): void {
    this._route.queryParams.subscribe((params) => {
      const raw = params['perpsData'];

      try {
        this.token = JSON.parse(raw);

        if (this.token?.ticker) {
          this.loadCandles(this.selectedInterval);
        }
      } catch (err) {}
    });
  }

  onIntervalChange(interval: string) {
    this.selectedInterval = interval;
    this.loadCandles(interval);
  }

  loadCandles(interval: string) {
    if (!this.token?.ticker) return;

    this._perpsService.fetchPerpsChart(this.token.ticker, interval).subscribe((data) => {
      this.candles = data;
      this._ref.detectChanges();
    });
  }

  parseChange(change: string): number {
    return parseFloat(change.replace(/[^\d.-]/g, '')) || 0;
  }

  tradeToken(token: PerpsData | undefined, action: string): void {
    if (!token) return;
    // For Long/Short open the perps order sheet directly
    if (action === 'Long' || action === 'Short') {
      const data: PerpsOrderSheetData = {
        action: action as 'Long' | 'Short',
        token: { ticker: token.ticker, name: token.name, price: token.price },
      };
      this._bottomSheet.open(PerpsOrderSheetComponent, {
        data,
        panelClass: 'bottom-sheet-fit-content',
      });
      return;
    }
    // Fallback retains previous behavior for Buy/Sell if needed
    this._router.navigate(['ai/swap']);
  }
}
