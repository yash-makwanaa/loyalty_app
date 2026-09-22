import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PerpsData, PerpsService } from '../../../services/perps.service';
import { FormatValuesPipe } from 'src/app/shared/pipes/format-values.pipe';

@Component({
  selector: 'app-perps',
  imports: [CommonModule, FormatValuesPipe],
  templateUrl: './perps.component.html',
  styleUrl: './perps.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerpsComponent {
  private _router = inject(Router);
  private _perpsService = inject(PerpsService);
  private _cdr = inject(ChangeDetectorRef);
  perpsData: PerpsData[] = [];

  limit = 10;
  offset = 0;
  isLoading = false;
  allLoaded = false;

  openProfile(): void {
    this._router.navigate(['connection/profile']);
  }

  ngOnInit() {
    this.fetchPerps();
  }

  public fetchPerps(): void {
    if (this.isLoading || this.allLoaded) {
      return;
    }

    this.isLoading = true;
    this._cdr.detectChanges();

    this._perpsService.fetchPerpMarkets(this.offset, this.limit).subscribe({
      next: (data: PerpsData[]) => {
        if (data.length === 0) {
          this.allLoaded = true;
        } else {
          this.perpsData = [...this.perpsData, ...data];
          this.offset += this.limit;
          this.limit += this.limit;
        }
        this.isLoading = false;
        this._cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this._cdr.detectChanges();
      },
    });
  }

  goToTokenDetails(perpsData: PerpsData): void {
    if (perpsData) {
      this._router.navigate(['ai/token-info'], {
        queryParams: {
          perpsData: JSON.stringify(perpsData),
          tab: 'Hyperliquid perps',
        },
      });
    }
  }

  parseChange(change: string): number {
    return parseFloat(change.replace(/[^\d.-]/g, '')) || 0;
  }

  onScrollFetch(event: any): void {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    const nearBottom = scrollHeight - scrollTop <= clientHeight + 200;

    if (nearBottom && !this.isLoading && !this.allLoaded) {
      this.fetchPerps();
      this._cdr.markForCheck();
    }
  }
  @ViewChild('tokensList') tokensList!: ElementRef;
  ngAfterViewInit() {
    if (this.tokensList?.nativeElement) {
      this.tokensList.nativeElement.addEventListener('scroll', (event: any) => {
        this.onScrollFetch(event);
      });
    }
  }
}
