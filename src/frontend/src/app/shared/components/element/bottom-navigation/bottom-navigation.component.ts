import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-bottom-navigation',
  templateUrl: './bottom-navigation.component.html',
  styleUrls: ['./bottom-navigation.component.scss'],
  imports: [CommonModule],
})
export class BottomNavigationComponent {
  private _router = inject(Router);

  @Input() activeTab = 'Home';
  tabs = [
    {
      icon: `assets/images/icons/home.png 1x,
      assets/images/icons/home@2x.png 2x,
      assets/images/icons/home@3x.png 3x`,
      iconActive: `assets/images/icons/home-active.png 1x,
      assets/images/icons/home-active@2x.png 2x,
      assets/images/icons/home-active@3x.png 3x`,
      title: 'Home',
      routerLink: '/connection/home',
    },

    {
      icon: `assets/images/icons/tokens-icon.svg `,
      iconActive: `assets/images/icons/tokens-active.svg`,
      title: 'Market',
      routerLink: '/ai/market-page',
    },
    {
      icon: `assets/images/icons/feed-icon.svg`,
      iconActive: `assets/images/icons/feed.svg`,
      title: 'Activity',
      routerLink: '/connection/activity',
    },
    {
      icon: `assets/images/icons/ai.png 1x,
      assets/images/icons/ai@2x.png 2x,
      assets/images/icons/ai@3x.png 3x`,
      iconActive: `assets/images/icons/ai-active.png 1x,
      assets/images/icons/ai-active@2x.png 2x,
      assets/images/icons/ai-active@3x.png 3x`,
      title: 'AI Trade',
      routerLink: '/ai',
    },
    {
      icon: `assets/images/icons/predict-icon.svg `,
      iconActive: `assets/images/icons/predict-active.svg`,
      title: 'Predict',
      routerLink: '/ai/polyevent',
    },
  ];

  isInactive(title: string): boolean {
    return title !== this.activeTab;
  }

  navigate(url: string): void {
    this._router.navigate([url]);
  }
}
