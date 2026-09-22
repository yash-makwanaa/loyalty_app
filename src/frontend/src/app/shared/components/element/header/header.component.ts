import { CommonModule, Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  EventEmitter,
  HostListener,
  inject,
  Input,
  Output,
  TemplateRef,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Referral } from 'src/app/core/interfaces/referral';
import { Router } from '@angular/router';
import { User } from 'src/app/core/interfaces/user';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { getUser } from 'src/app/views/onboarding/state/user.selector';

@Component({
    imports: [CommonModule],
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent {
  @Input() referral?: Referral;
  @Input() showRightIcon1: boolean = false;
  @Input() showRightIcon2: boolean = false;
  @Input() showBackBtn: boolean = false;
  @Input() showAddIcon: boolean = false;
  @Input() showCenterIcon: boolean = false;
  @Input() showCenterTitle: boolean = false;
  @Input() centerTitle?: string = '';
  @Input() bkgClass: string = '';
  @Input() bkgColor: boolean = false;
  @Input() showMenuIcon: boolean = false;
  @Input() title: string = '';
  @Input() vouchersCount?: number;
  @Input() recordsCount: number = 0;
  @Output() onRightIcon1Clicked = new EventEmitter<any>();
  @Output() onRightIcon2Clicked = new EventEmitter<any>();
  @Output() onVouchersClicked = new EventEmitter<any>();
  @Output() onAddIconClicked = new EventEmitter<any>();
  @Output() onMenuIconClicked = new EventEmitter<any>();
  @Output() onBackClicked = new EventEmitter<any>();
  private _location = inject(Location);
  private _router = inject(Router);
  private _store = inject(Store<AppState>);

  isSticky: boolean = false;

  user$: Observable<User> = this._store.select(getUser);
  
  @ContentChild('headerRightIcon1') customRightIcon1?: TemplateRef<any>;

  @HostListener('body:scroll', [])
  onScroll() {
    this.isSticky = document.body.scrollTop > 0;
  }

  constructor() {}
  back() {
    // Fallback: if no history entry, navigate to a safe route
    if (window.history.length > 1) {
      this._location.back();
    } else {
      this._router.navigate(['ai']);
    }
  }

  onRightIcon1Click() {
    this.onRightIcon1Clicked.emit();
  }

  onRightIcon2Click() {
    this.onRightIcon2Clicked.emit();
  }

  onBackClick() {
    this.onBackClicked.emit();
  }

  hasCustomRightIcon1(): boolean {
    // Check if custom content is provided via ng-content
    return !!this.customRightIcon1;
  }

  onMenuClick() {
    this.onMenuIconClicked.emit();
  }

  onVouchersClick() {
    this.onVouchersClicked.emit();
  }

  onAddIconClick() {
    this.onAddIconClicked.emit();
  }
}
