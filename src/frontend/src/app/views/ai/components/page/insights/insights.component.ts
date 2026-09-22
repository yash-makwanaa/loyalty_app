import { CommonModule, Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import { Subscription, take } from 'rxjs';
import { Insight, Platform } from 'src/app/core/interfaces/platform';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import Swiper from 'swiper';
import { getInsights, getInsightsSuccess } from '../../../state/insights.actions';
import { getInsightsForPlatform } from '../../../state/insights.selector';
import { PlatformInsightsComponent } from '../../elements/platform-insights/platform-insights.component';

@Component({
    selector: 'app-insights',
    templateUrl: './insights.component.html',
    styleUrls: ['./insights.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, PlatformInsightsComponent]
})
export class InsightsComponent implements OnInit, OnDestroy {
  private _location = inject(Location);
  private _ref = inject(ChangeDetectorRef);
  private _router = inject(Router);
  private _store = inject(Store<AppState>);
  private _insightsSubscription?: Subscription;
  private _actionsSubject = inject(ActionsSubject);
  private _successSubscription?: Subscription;
  insights: Insight[] = [];
  swiper?: Swiper;
  currentIndex?: number = 0;
  progress = 0;
  interval = 10000;
  progressInterval: any;
  holdTimeout: any;
  isPaused = false;
  touchStartX = 0;
  touchStartTime = 0;
  touchHold = false;
  touchHoldThreshold = 200;
  platform: Platform;

  constructor() {
    this.platform = this._router.getCurrentNavigation()?.extras.state?.['platform'];

    this._successSubscription = this._actionsSubject
      .pipe(ofType(getInsightsSuccess))
      .subscribe((x) => {
        if (this._successSubscription) {
          this._insightsSubscription = this._store
            .select(getInsightsForPlatform(this.platform.platform_key))
            .pipe(take(1))
            .subscribe((x) => {
              if (x) {
                this.insights = x;
                this.initializeSwiper();
                this.startProgressLoop();
              }
              this._ref.detectChanges();
            });
        }
      });
  }

  ngOnDestroy(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }
    if (this.holdTimeout) {
      clearTimeout(this.holdTimeout);
    }
    this._insightsSubscription?.unsubscribe();
    this._successSubscription?.unsubscribe();
  }

  ngAfterViewInit() {}

  ngOnInit(): void {
    this._store.dispatch(getInsights({ platform: this.platform.platform_key }));
  }

  initializeSwiper() {
    this.swiper = new Swiper('.swiper-container', {
      allowTouchMove: false,
      autoplay: {
        delay: this.interval,
      },
      loop: false,
      on: {
        slideChange: () => {
          if (this.swiper) {
            this.currentIndex = this.swiper.activeIndex;
            this.progress = 0;
          }
        },
        reachEnd: () => {
          this.checkIfLastSlideAndNavigate();
        },
      },
    });
  }

  startProgressLoop() {
    this.progressInterval = setInterval(() => {
      if (!this.isPaused) {
        this.progress += 100 / (this.interval / 100);
        if (this.progress >= 100) {
          if (this.currentIndex === this.insights.length - 1) {
            this._location.back();
          } else if (this.swiper) {
            this.swiper.slideNext();
          }
        }
      }
      this._ref.detectChanges();
    }, 100);
  }

  onTouchStart(event: TouchEvent) {
    this.touchStartX = event.touches[0].clientX;
    this.touchStartTime = new Date().getTime();
    this.touchHold = false;

    this.holdTimeout = setTimeout(() => {
      this.isPaused = true;
      this.touchHold = true;
    }, this.touchHoldThreshold);
  }

  onTouchEnd(event: TouchEvent) {
    const targetElement = event.target as HTMLElement;
    if (targetElement.innerHTML == 'Share') {
      return;
    }
    const touchEndX = event.changedTouches[0].clientX;
    const touchEndTime = new Date().getTime();
    const touchDuration = touchEndTime - this.touchStartTime;

    if (this.holdTimeout) {
      clearTimeout(this.holdTimeout);
    }

    if (this.touchHold) {
      this.isPaused = false;
    } else {
      const screenWidth = window.innerWidth;

      if (touchDuration < this.touchHoldThreshold) {
        if (touchEndX < screenWidth / 2) {
          if (this.swiper) {
            this.swiper.slidePrev();
          }
        } else {
          if (this.currentIndex === this.insights.length - 1) {
            this._location.back();
          } else if (this.swiper) {
            this.swiper.slideNext();
          }
        }
      }
    }
  }

  checkIfLastSlideAndNavigate() {
    if (this.currentIndex === this.insights.length - 1) {
      if (this.swiper) {
        this.swiper.allowSlideNext = false;
        setTimeout(() => {
          this._location.back();
        }, 100);
      }
    } else {
      if (this.swiper) {
        this.swiper.allowSlideNext = true;
      }
    }
  }
}
