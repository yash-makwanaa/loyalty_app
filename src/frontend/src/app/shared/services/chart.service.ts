import { Injectable } from '@angular/core';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';

@Injectable({ providedIn: 'root' })
export class ChartService {
  getBarChartConfigurations(
    type: ChartType,
    labels: string[],
    data: number[],
    xLabel?: string,
    yLabel?: string,
  ): ChartConfiguration {
    const chartConfig: ChartConfiguration = {
      type: type as ChartType,
      data: {
        labels: labels,
        datasets: [
          {
            data: data,
            backgroundColor: [
              'rgba(255, 99, 132, 0.2)',
              'rgba(255, 159, 64, 0.2)',
              'rgba(255, 205, 86, 0.2)',
              'rgba(75, 192, 192, 0.2)',
              'rgba(54, 162, 235, 0.2)',
              'rgba(54, 162, 235, 0.2)',
              'rgba(244, 99, 0, 0.2)',
            ],
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: true,
              text: xLabel,
              font: {
                size: 10,
              },
            },
            ticks: {
              font: {
                size: 10,
              },
            },
            grid: {
              drawOnChartArea: false,
              drawTicks: false,
            },
          },
          y: {
            title: {
              display: true,
              text: yLabel,
              font: {
                size: 10,
              },
            },
            grid: {
              display: false,
              drawOnChartArea: false,
              drawTicks: false,
            },
            beginAtZero: true,
          },
        },
        layout: {
          padding: {
            left: 4,
            right: 4,
            top: 20,
            bottom: 8,
          },
        },
        plugins: {
          tooltip: {
            enabled: false,
          },
          legend: {
            display: false,
          },
        },
        interaction: {
          mode: undefined,
        },
      },
    };
    return chartConfig;
  }
}
