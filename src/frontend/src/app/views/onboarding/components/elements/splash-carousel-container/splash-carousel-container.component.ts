import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
    selector: 'app-splash-carousel-container',
    templateUrl: './splash-carousel-container.component.html',
    styleUrls: ['./splash-carousel-container.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule]
})
export class SplashCarouselContainerComponent {
  @Input() titleText?: string;
  @Input() subText?: string;
  @Input() imgSrc?: string;
}
