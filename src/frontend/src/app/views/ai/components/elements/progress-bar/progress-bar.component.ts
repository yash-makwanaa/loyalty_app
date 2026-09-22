import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RoundProgressModule, RoundProgressComponent } from 'angular-svg-round-progressbar';
@Component({
  selector: 'app-progress-bar',
  imports: [RoundProgressComponent],
  templateUrl: './progress-bar.component.html',
  styleUrl: './progress-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  @Input() value: number = 0;
  @Input() max: number = 100;
  @Input() radius: number = 70;
  @Input() stroke: number = 12;
  @Input() color: string = '#20c997';
  @Input() background: string = '#e5e5e5';
  semicircle = true;
}
