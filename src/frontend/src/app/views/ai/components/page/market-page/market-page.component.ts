import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { BottomNavigationComponent } from 'src/app/shared/components/element/bottom-navigation/bottom-navigation.component';
import { TokensPageComponent } from '../tokens-page/tokens-page.component';
import { PerpsComponent } from '../perps/perps.component';
import { CommonModule } from '@angular/common';
import { PerpsData } from '../../../services/perps.service';

@Component({
  selector: 'app-market-page',
  standalone: true,
  imports: [
    HeaderComponent,
    BottomNavigationComponent,
    TokensPageComponent,
    PerpsComponent,
    CommonModule,
  ],
  templateUrl: './market-page.component.html',
  styleUrls: ['./market-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarketPageComponent implements OnInit {
  activeTab: 'Spot' | 'Hyperliquid perps' = 'Spot';

  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);

  ngOnInit() {
    this._route.queryParams.subscribe((params) => {
      const tab = params['tab'] as 'Spot' | 'Hyperliquid perps';
      this.setTab(tab || 'Spot', false);
    });
  }

  setTab(tab: 'Spot' | 'Hyperliquid perps', updateUrl: boolean = true) {
    this.activeTab = tab;

    if (updateUrl) {
      this._router.navigate([], {
        relativeTo: this._route,
        queryParams: { tab },
        queryParamsHandling: 'merge',
      });
    }

    this._ref.markForCheck();
  }

  openProfile() {
    this._router.navigate(['connection/profile']);
  }
}
