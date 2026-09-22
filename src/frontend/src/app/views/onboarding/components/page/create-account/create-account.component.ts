import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import { Observable, Subscription, take } from 'rxjs';
import { UserDto } from 'src/app/core/dto/user-dto';
import { User } from 'src/app/core/interfaces/user';
import { AuthService } from 'src/app/core/services/auth.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { WalletLoaderComponent } from 'src/app/shared/components/element/wallet-loader/wallet-loader.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { NotificationService } from 'src/app/shared/services/notification.service';
import {
  createAccount,
  createAccountFailed,
  createAccountSuccess,
} from '../../../state/user.actions';
import { getUser } from '../../../state/user.selector';

@Component({
    selector: 'app-create-account',
    templateUrl: './create-account.component.html',
    styleUrls: ['./create-account.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        HeaderComponent,
        WalletLoaderComponent,
    ]
})
export class CreateAccountComponent implements OnInit, OnDestroy {
  user$?: Observable<User | null>;

  clicked: boolean = false;
  showWalletLoader: boolean = false;
  private _actionsSubscription?: Subscription;
  private _failedSubscription?: Subscription;
  private _router = inject(Router);
  private _actionsSubject = inject(ActionsSubject);
  private _store = inject(Store<AppState>);
  private _formBuilder = inject(FormBuilder);
  private _analyticsService = inject(AnalyticsService);
  private _notificationService = inject(NotificationService);
  private _authService = inject(AuthService);
  private _userSubscription?: Subscription;

  constructor() {
    this._actionsSubscription = this._actionsSubject
      .pipe(ofType(createAccountSuccess))
      .subscribe((_) => {
        this.clicked = false;
        if (this._actionsSubscription) {
          this.showWalletLoader = true;
          setTimeout(() => {
            this.showWalletLoader = false;
            // Navigate to join group screen after profile creation
            this._router.navigate(['/auth/join-group'], { replaceUrl: true });
          }, 3000);
        }
      });
    this._failedSubscription = this._actionsSubject
      .pipe(ofType(createAccountFailed))
      .subscribe((_) => {
        this.clicked = false;
      });
  }

  async ngOnInit(): Promise<void> {
    const referralCode = await this._authService.getReferralCode();
    if (referralCode) {
      this.signUpFormGroup.get('referralCode')?.patchValue(referralCode);
    }
    this.user$ = this._store.select(getUser);
  }

  ngOnDestroy(): void {
    this._actionsSubscription?.unsubscribe();
    this._failedSubscription?.unsubscribe();
    this._userSubscription?.unsubscribe();
  }

  signUpFormGroup: FormGroup = this._formBuilder.group({
    firstName: new FormControl<string | null>('', Validators.required),
    referralCode: new FormControl<string | null>(''),
  });

  onSubmit() {
    const firstName = this.signUpFormGroup.get('firstName')?.value;
    const referralCode = this.signUpFormGroup.get('referralCode')?.value;
    const userDto: UserDto = {
      first_name: firstName,
    };

    if (referralCode) userDto.referral_used = referralCode;
    this._store
      .select(getUser)
      .pipe(take(1))
      .subscribe((user) => {
        if (user.user_id) {
          this._store.dispatch(createAccount({ userId: user.user_id, userDto: userDto }));
        }
      });
    this._analyticsService.log('auth_create_account', userDto);
  }
}
