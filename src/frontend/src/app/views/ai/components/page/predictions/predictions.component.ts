import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { WhaleAlertsService, WhaleAlert } from '../../../services/whale-alerts.service';
import { CommonModule } from '@angular/common';
import { FormatValuesPipe } from '../../../../../shared/pipes/format-values.pipe';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { AppState } from '@capacitor/app';
import { Store } from '@ngrx/store';
import { getWhaleTxSuccess } from '../../../state/whale-tx.actions';
import { selectWhaleAlerts } from '../../../state/whale-tx.selector';
import { AblyService } from 'src/app/shared/services/ably.service';
import { InboundMessage, messageCallback } from 'ably';
import { FEATURE_NAME } from '../../../services/whale-alerts-handler.service';
import { formatDistanceToNow } from 'date-fns';
@Component({
  selector: 'app-predictions',
  imports: [CommonModule, FormatValuesPipe, BottomNavigationComponent],
  templateUrl: './predictions.component.html',
  styleUrl: './predictions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PredictionsComponent {
  private _whaleAlertsService = inject(WhaleAlertsService);
  private _ref = inject(ChangeDetectorRef);
  private _store = inject(Store<AppState>);
  private _ablyService = inject(AblyService);
  ablyListener?: messageCallback<InboundMessage>;

  feedItems: WhaleAlert[] = [];
  topic = 'common:whale-poly-txs';

  limit = 10;
  offset = 0;
  isLoading = false;
  allLoaded = false;

  async ngOnInit(): Promise<void> {
    this._whaleAlertsService.getPrediciton().subscribe((predictions) => {
      this._store.dispatch(getWhaleTxSuccess({ messages: predictions }));
    });

    this._store.select(selectWhaleAlerts).subscribe((predictions) => {
      this.feedItems = this.cleanPredictionTokens(predictions);
      this._ref.markForCheck();
    });

    await this._ablyService.connect();
    this.ablyListener = await this._ablyService.subscribe(this.topic, FEATURE_NAME);
  }

  fetchPredictions(): void {
    this.isLoading = true;

    this._whaleAlertsService.getPrediciton(this.limit, this.offset).subscribe({
      next: (alerts: WhaleAlert[]) => {
        const sorted = alerts.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );

        if (sorted.length < this.limit) {
          this.allLoaded = true;
        }

        this.feedItems = [...this.feedItems, ...this.cleanPredictionTokens(sorted)];

        this.offset += this.limit;

        this.isLoading = false;
        this._ref.markForCheck();
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  onScrollFetchMore(event: any): void {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    const nearBottom = scrollHeight - scrollTop <= clientHeight + 200;

    if (nearBottom && !this.isLoading && !this.allLoaded) {
      this.fetchPredictions();
    }
  }

  cleanPredictionTokens(alerts: WhaleAlert[]): WhaleAlert[] {
    const cleanToken = (token: any) => {
      if (!token?.name) return token;

      const match = token.name.match(/^\[(Yes|No)\]\s*(.*)$/i);
      if (match) {
        return {
          ...token,
          prediction_outcome: match[1],
          name: match[2],
        };
      }
      return {
        ...token,
        prediction_outcome: null,
      };
    };

    return alerts.map((alert) => ({
      ...alert,
      from_token: cleanToken(alert.from_token),
      to_token: cleanToken(alert.to_token),
    }));
  }

  getRelativeTime(dateStr: string): string {
    const raw = formatDistanceToNow(new Date(dateStr), { addSuffix: true });
    return raw.replace(/^about /, '').replace(/^less than /, '');
  }
}
