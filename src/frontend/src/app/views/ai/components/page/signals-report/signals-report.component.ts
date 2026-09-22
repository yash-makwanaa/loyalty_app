import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { ResearchTokenService, ResearchData } from '../../../services/research-token.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TokenService, TokenSignal } from '../../../services/token.service';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { Subscription } from 'rxjs';
import { ActionsSubject, Store } from '@ngrx/store';
import { createThread, createThreadSuccess } from '../../../state/thread.actions';
import { ofType } from '@ngrx/effects';
import { LangEvent } from 'src/app/core/interfaces/user';
import { AppState } from '@capacitor/app';
import { v4 as uuidv4 } from 'uuid';
@Component({
  selector: 'app-signals-report',
  standalone: true,

  imports: [CommonModule, HeaderComponent],
  templateUrl: './signals-report.component.html',
  styleUrls: ['./signals-report.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignalsReportComponent implements OnInit {
  isResearch = false;
  tokenInsights: ResearchData[] = [];
  selectedToken: ResearchData | null = null;
  private _createThreadSubscription?: Subscription;
  private _actionsSubject = inject(ActionsSubject);
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _researchService = inject(ResearchTokenService);
  private _ref = inject(ChangeDetectorRef);
  private _store = inject(Store<AppState>);
  private _tokenService = inject(TokenService);
  name = '';
  createdAt = '';
  ticker = '';
  isExpand = false;
  private readonly limit = 10;

  offset!: number;
  loading = false;
  signals: TokenSignal[] = [];

  ngOnInit(): void {
    this._route.queryParams.subscribe((params) => {
      this.ticker = params['ticker'];
      this.isExpand = params['isExpand'] === 'true';
      if (this.ticker && this.isExpand) {
        this.searchTokenFromStart();
      } else {
        this._researchService.getResearch().subscribe((data: ResearchData[]) => {
          const matchedToken = data.find((item) => {
            return item?.ticker?.toLowerCase() === this.ticker?.toLowerCase();
          });

          this.selectedToken = matchedToken ?? null;

          this._ref.markForCheck();
        });
      }
    });
  }

  tradeToken(): void {
    const messageText = `Trade $ ${this.selectedToken?.ticker} token with contract address: ${this.selectedToken?.address} on ${this.selectedToken?.chain}.`;
    console.log(this.selectedToken);
    const tokenDetails = {
      tradeMessage: messageText,
    };

    this._createThreadSubscription = this._actionsSubject
      .pipe(ofType(createThreadSuccess))
      .subscribe((x) => {
        this._router.navigate(['ai/chat-container'], {
          queryParams: {
            threadId: x.thread.thread_id,
            tradeMessage: messageText,
          },
        });
      });

    const langEvent: LangEvent = {
      id: uuidv4(),
      content: messageText,
    };

    this._store.dispatch(createThread({ message: langEvent }));
  }

  ngOnDestroy() {
    this._createThreadSubscription?.unsubscribe();
  }

  searchTokenFromStart() {
    this.offset = 0;
    this.selectedToken = null;
    this.loading = true;
    this.fetchNextBatch();
  }

  private fetchNextBatch() {
    this._tokenService.getTokenSignals(this.limit, this.offset).subscribe({
      next: (tokens) => {
        if (!tokens || tokens.length === 0) {
          this.loading = false;
          return;
        }

        const match = tokens.find((t) => t?.ticker?.toLowerCase() === this.ticker?.toLowerCase());

        if (match) {
          // Convert TokenSignal to ResearchData format
          this.selectedToken = {
            id: match.id,
            username: '',
            userId: '',
            ticker: match.ticker,
            name: match.name,
            address: match.address,
            audio_url: '',
            summary: match.headline || '',
            chain: match.chain,
            extraInfo: '',
            status: match.status || 'completed',
            created_at: match.created_at || new Date().toISOString(),
            recommendation: match.recommendation,
            headline: match.headline,
            current_price: match.current_price ? `$${match.current_price.toFixed(4)}` : undefined,
            price_change24h: match.price_change24h ? `${match.price_change24h > 0 ? '+' : ''}${match.price_change24h.toFixed(2)}%` : undefined,
            entry_price: match.entry_price ? `$${match.entry_price.toFixed(4)}` : undefined,
            target_price: match.target_price ? `$${match.target_price.toFixed(4)}` : undefined,
            stop_loss: match.stop_loss ? `$${match.stop_loss.toFixed(4)}` : undefined,
            thesis: match.thesis,
            duration: match.duration,
            confidence: match.confidence
          };
          this.loading = false;
          this._ref.markForCheck();
        } else {
          this.offset += this.limit;
          this.fetchNextBatch();
        }
      },
      error: (err) => {
        console.error('Error fetching tokens', err);
        this.loading = false;
      },
    });
  }
}
