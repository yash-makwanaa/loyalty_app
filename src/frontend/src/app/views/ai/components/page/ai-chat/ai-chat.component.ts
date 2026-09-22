import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Platform } from 'src/app/core/interfaces/platform';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { getAllPlatforms } from 'src/app/views/connection/state/data.selector';
import { AITASKTYPE } from '../../../ai.component';

@Component({
    selector: 'app-ai-chat',
    imports: [HeaderComponent, CommonModule],
    templateUrl: './ai-chat.component.html',
    styleUrl: './ai-chat.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AiChatComponent implements OnInit {
  AITASKTYPE = AITASKTYPE;
  private _router = inject(Router);
  private _analyticsService = inject(AnalyticsService);
  private _store = inject(Store<AppState>);
  platforms$: Observable<Platform[]> = this._store.select(getAllPlatforms);

  type: number;

  constructor() {
    this.type = this._router.getCurrentNavigation()?.extras.state?.['type'];
  }

  ngOnInit(): void {}

  openInsights(platform?: Platform) {
    if (platform && this.isInsightAvailable(platform)) {
      this._analyticsService.log('insights_viewed', { platform_name: platform });
      this._router.navigate(['ai/insights'], {
        state: {
          platform: platform,
        },
      });
    }
  }

  getPlatforms(platforms: Platform[] | null) {
    return platforms?.sort((a, b) => {
      if (this.isInsightAvailable(a)) return -1;
      return 1;
    });
  }

  isInsightAvailable(platform: Platform) {
    return platform.has_insights && platform?.connection_state?.key?.toLowerCase() === 'view';
  }
}
