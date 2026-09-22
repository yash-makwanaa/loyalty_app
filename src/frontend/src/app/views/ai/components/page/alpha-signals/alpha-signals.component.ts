import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  inject,
  ChangeDetectorRef,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { TokenService, TokenSignal } from '../../../services/token.service';
import { ResearchTokenService } from '../../../services/research-token.service';

@Component({
  selector: 'app-alpha-signals',
  standalone: true,
  imports: [CommonModule, HeaderComponent, BottomNavigationComponent],
  templateUrl: './alpha-signals.component.html',
  styleUrl: './alpha-signals.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlphaSignalsComponent implements OnInit {
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);
  private _tokenService = inject(TokenService);

  signals: TokenSignal[] = [];
  isLoading = false;
  allLoaded = false;
  limit = 10;
  offset = 0;
  selectedTab = 'All';
  tabs = ['All'];

  ngOnInit(): void {
    this.loadSignals();
  }

  private loadSignals(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this._ref.markForCheck();

    this._tokenService.getTokenSignals(this.limit, this.offset).subscribe({
      next: (data) => {
        if (data.length === 0) {
          this.allLoaded = true;
        } else {
          this.signals = [...this.signals, ...data];
          this.offset += this.limit;
          console.log('Loaded signals:', this.limit);
        }
        this.isLoading = false;
        this._ref.markForCheck();
      },
      error: (err) => {
        this.isLoading = false;
        this._ref.markForCheck();
      },
    });
  }

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  selectTab(tab: string): void {
    this.selectedTab = tab;
  }

  navigateToSignalsReport(ticker: string): void {
    this._router.navigate(['ai/signals-report'], {
      queryParams: {
        ticker,
        isExpand: true,
      },
    });
  }

  onScrollFetchMore(event: any): void {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    const nearBottom = scrollHeight - scrollTop <= clientHeight + 200;

    if (nearBottom && !this.isLoading && !this.allLoaded) {
      this.loadSignals();
    }
  }
}
