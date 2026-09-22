import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { PolymarketEvent, PolymarketService } from 'src/app/views/ai/services/polymarket.service';

@Component({
  selector: 'app-predictions-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './predictions-home.component.html',
  styleUrl: './predictions-home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PredictionsHomeComponent {
  private _polymarketService = inject(PolymarketService);
  private _ref = inject(ChangeDetectorRef);
  private _router = inject(Router);
  events: PolymarketEvent[] = [];

  ngOnInit(): void {
    this._polymarketService.getEvents(2, 0).subscribe({
      next: (res) => {
        this.events = (res?.data || []).slice(0, 2);
        this._ref.markForCheck();
      },
    });
  }

  openPredict(): void {
    this._router.navigate(['ai/polyevent']);
  }

  openEvent(e: PolymarketEvent): void {
    // If only one market, go straight to market; else go to event
    if (e.markets && e.markets.length === 1) {
      const m = e.markets[0];
      if (m?.id) {
        this._router.navigate(['ai/market-info'], { queryParams: { marketId: m.id } });
        return;
      }
    }
    this._router.navigate(['ai/polymarket'], { queryParams: { id: e.id } });
  }
}


