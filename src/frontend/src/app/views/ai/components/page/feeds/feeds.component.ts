import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WhaleAlertsComponent } from '../whale-alerts/whale-alerts.component';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PredictionsComponent } from '../predictions/predictions.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';

@Component({
  selector: 'app-feeds',
  imports: [WhaleAlertsComponent, CommonModule, PredictionsComponent, HeaderComponent],
  templateUrl: './feeds.component.html',
  styleUrl: './feeds.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedsComponent {
  tabs = ['Memes', 'Perps', 'Predictions'];
  selectedTab = this.tabs[0];
  private _route = inject(Router);

  openProfile(): void {
    this._route.navigate(['connection/profile']);
  }
}
