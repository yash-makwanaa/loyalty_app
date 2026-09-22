import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import Swiper from 'swiper';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { SplashCarouselContainerComponent } from '../splash-carousel-container/splash-carousel-container.component';

interface CarouselSlide {
  titleText: string;
  subText: string;
  imgSrc: string;
}

@Component({
    selector: 'app-ngx-carousel',
    templateUrl: './ngx-carousel.component.html',
    styleUrls: ['./ngx-carousel.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, SplashCarouselContainerComponent]
})
export class NgxCarouselComponent implements AfterViewInit, OnDestroy {
  private swiper?: Swiper;

  protected readonly slides: CarouselSlide[] = [
    {
      titleText: 'Connect apps',
      subText: 'Discover data',
      imgSrc:
        'assets/images/connect-apps.png 1x, assets/images/connect-apps@2x.png 2x, assets/images/connect-apps@3x.png 3x',
    },
    {
      titleText: 'Delegate tasks',
      subText: 'AI performs tasks on your behalf',
      imgSrc:
        'assets/images/delegate-task.png 1x, assets/images/delegate-task@2x.png 2x, assets/images/delegate-task@3x.png 3x',
    },
  ];

  ngAfterViewInit(): void {
    this.swiper = new Swiper('.mySwiper', {
      modules: [Navigation, Pagination, Autoplay],
      speed: 1500,
      autoplay: {
        delay: 2000,
        disableOnInteraction: false,
        stopOnLastSlide: true,
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
      },
    });
  }

  ngOnDestroy(): void {
    if (this.swiper) {
      this.swiper.destroy();
    }
  }
}
