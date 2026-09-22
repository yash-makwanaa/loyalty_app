import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, Input, OnDestroy } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

@Component({
    selector: 'app-chart',
    templateUrl: './chart.component.html',
    styleUrls: ['./chart.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class ChartComponent implements OnDestroy, AfterViewInit {
  @Input() index?: number;
  @Input() chartConfig?: ChartConfiguration;

  chart?: Chart;

  constructor() {
    Chart.register(...registerables);
  }
  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  ngAfterViewInit(): void {
    this.createChart();
  }

  createChart() {
    const ctx = document.getElementById(`chart-${this.index}`) as HTMLCanvasElement;

    if (this.chartConfig) {
      this.chart = new Chart(ctx, this.chartConfig);
    }
  }
}
