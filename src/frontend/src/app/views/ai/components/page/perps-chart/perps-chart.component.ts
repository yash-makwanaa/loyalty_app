import {
  Component,
  Input,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnChanges,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  createChart,
  IChartApi,
  ISeriesApi,
  CandlestickSeries,
  CandlestickData,
  Time,
} from 'lightweight-charts';
import { PerpsChartData } from '../../../services/perps.service';

@Component({
  selector: 'app-perps-chart',
  standalone: true,
  imports: [CommonModule],
  template: `<div #chartContainer class="chart-container"></div>`,
  styleUrls: ['./perps-chart.component.scss'],
})
export class PerpsChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('chartContainer', { static: true })
  chartContainer!: ElementRef<HTMLDivElement>;

  @Input() candles: PerpsChartData[] = [];
  @Input() selectedInterval: string = '1h';

  private chart!: IChartApi;
  private candleSeries!: ISeriesApi<'Candlestick'>;
  private resizeObserver!: ResizeObserver;

  ngAfterViewInit() {
    if (this.candles.length) {
      this.initChart();
    }
  }

  ngOnChanges() {
    if (this.chart) {
      this.chart.remove();
    }
    if (this.candles.length) {
      this.initChart();
    }
  }

  ngOnDestroy() {
    if (this.chart) this.chart.remove();
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }

  private initChart() {
    this.chart = createChart(this.chartContainer.nativeElement, {
      layout: {
        background: { color: '#ffffff' },
        textColor: '#333',
      },
      grid: {
        vertLines: { color: '#eee' },
        horzLines: { color: '#eee' },
      },
      rightPriceScale: { borderColor: '#ccc' },
      timeScale: { borderColor: '#ccc', timeVisible: true },
      crosshair: { mode: 0 },
      width: this.chartContainer.nativeElement.clientWidth,
      height: this.chartContainer.nativeElement.clientHeight,
      localization: { locale: 'en-US' },
    });

    this.candleSeries = this.chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderUpColor: '#26a69a',
      borderDownColor: '#ef5350',
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    const formattedData: CandlestickData[] = this.candles.map((c) => ({
      time: (c.t / 1000) as Time,
      open: Number(c.o),
      high: Number(c.h),
      low: Number(c.l),
      close: Number(c.c),
    }));
    this.candleSeries.setData(formattedData);

    this.resizeObserver = new ResizeObserver(() => {
      this.chart.applyOptions({
        width: this.chartContainer.nativeElement.clientWidth,
        height: this.chartContainer.nativeElement.clientHeight,
      });
    });
    this.resizeObserver.observe(this.chartContainer.nativeElement);
  }
}
