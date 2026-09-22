import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Input, OnInit } from '@angular/core';
import { Share } from '@capacitor/share';
import { ChartConfiguration, ChartType } from 'chart.js';
import { Insight } from 'src/app/core/interfaces/platform';
import { ChartComponent } from 'src/app/shared/components/element/chart/chart.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { ChartService } from 'src/app/shared/services/chart.service';

@Component({
    selector: 'app-platform-insights',
    templateUrl: './platform-insights.component.html',
    styleUrls: ['./platform-insights.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, ChartComponent]
})
export class PlatformInsightsComponent implements OnInit {
  private _chartService = inject(ChartService);
  private _analyticsService = inject(AnalyticsService);
  @Input() index?: number;
  @Input() insight?: Insight;
  chartConfig?: ChartConfiguration;

  constructor() {}

  ngOnInit(): void {
    if (this.insight) {
      this.chartConfig = this.getChartConfigurations(this.insight);
    }
  }

  getChartConfigurations(insight: Insight) {
    switch (insight.type) {
      case 'bar':
        return this._chartService.getBarChartConfigurations(
          insight.type as ChartType,
          insight.labels,
          insight.data,
          insight.x_axis_label,
          insight.y_axis_label,
        );
      default:
        return this._chartService.getBarChartConfigurations(
          insight.type as ChartType,
          insight.labels,
          insight.data,
          insight.x_axis_label,
          insight.y_axis_label,
        );
    }
  }

  async onShare(insight?: Insight) {
    this._analyticsService.log('on_insight_share', {
      insight: insight,
    });
    await Share.share({
      title: insight?.text,
      text: insight?.subtext,
      dialogTitle: insight?.text,
    });
  }
}
