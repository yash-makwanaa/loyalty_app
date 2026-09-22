import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { NgxCarouselComponent } from '../../elements/ngx-carousel/ngx-carousel.component';

@Component({
    selector: 'app-splash',
    templateUrl: './splash.component.html',
    styleUrls: ['./splash.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, NgxCarouselComponent]
})
export class SplashComponent {
  private readonly _router = inject(Router);
  private readonly _analyticsService = inject(AnalyticsService);
  private readonly _authService = inject(AuthService);

  async onClick(): Promise<void> {
    this._authService.getIpInfo().subscribe((ipInfo) => {
      this._analyticsService.log('get_started');
      this._router.navigate(['/auth/login'], {
        state: {
          countryCode: ipInfo.countryCode,
        },
      });
    });
  }
}
