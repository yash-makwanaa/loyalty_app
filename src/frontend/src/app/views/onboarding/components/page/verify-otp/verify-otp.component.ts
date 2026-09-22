import { CommonModule, Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { NgOtpInputComponent, NgOtpInputModule } from 'ng-otp-input';
import { Observable, Subscription, interval, take } from 'rxjs';
import { Country, User } from 'src/app/core/interfaces/user';
import { LoaderService } from 'src/app/core/services/loader.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { getUser } from '../../../state/user.selector';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { AuthService } from 'src/app/core/services/auth.service';
import { registerSuccess } from '../../../state/user.actions';

@Component({
    selector: 'app-verify-otp',
    templateUrl: './verify-otp.component.html',
    styleUrls: ['./verify-otp.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, NgOtpInputModule, HeaderComponent]
})
export class VerifyOtpComponent implements OnInit, OnDestroy {
  phoneNumber?: string;
  country: Country;
  countryCode: string;
  verificationId: string;
  resendTimer = 30;
  otp?: string;
  isError: boolean = false;
  clicked: boolean = false;
  user$?: Observable<User | null>;
  private _userSubscription?: Subscription;
  private _analyticsService = inject(AnalyticsService);
  private _notificationService = inject(NotificationService);
  private _location = inject(Location);
  private _store = inject(Store<AppState>);
  private _router = inject(Router);
  private _ref = inject(ChangeDetectorRef);
  private _loaderService = inject(LoaderService);
  private _authService = inject(AuthService);
  @ViewChild(NgOtpInputComponent, { static: false }) ngOtpInput?: NgOtpInputComponent;

  constructor() {
    this.registerFirebaseListeners();
    this.country = this._router.getCurrentNavigation()?.extras?.state?.['country'];
    this.countryCode = this._router.getCurrentNavigation()?.extras?.state?.['countryCode'];
    this.phoneNumber = this._router.getCurrentNavigation()?.extras?.state?.['phoneNumber'];
    this.verificationId = this._router.getCurrentNavigation()?.extras?.state?.['verificationId'];
  }

  onOtpChange($event: string) {
    this.isError = false;
    this.otp = $event.length == 6 ? $event : '';
    this._ref.detectChanges();
  }

  ngOnInit(): void {
    // There is a bug in the ng-otp-input library for iOS
    // If autoFocus is on for the library it causes the whole screen to go up and out of bounds when the keyboard opens automatically
    // To avoid that issue the disableAutoFocus is set as true in html and then manually focusing the input after 100ms.
    // Note: If no delay is set it causes the same issue as autoFocus
    setTimeout(() => {
      let eleId = this.ngOtpInput?.getBoxId(0);
      this.ngOtpInput?.focusTo(eleId);
    }, 100);

    this.user$ = this._store.select(getUser);
    this._userSubscription = this.user$?.subscribe((x) => {
      if (x?.country) {
        this.country = x.country;
      }
      if (x?.phone_number) {
        this.phoneNumber = x.phone_number;
      }
    });
    this.startTimer();
  }

  ngOnDestroy(): void {
    FirebaseAuthentication.removeAllListeners();
    this._userSubscription?.unsubscribe();
  }

  async resendOTP() {
    if (this.phoneNumber && this.country) {
      this._loaderService.showLoader();
      this.isError = false;
      this.ngOtpInput?.otpForm.reset();
      this._authService.sendOTP(this.phoneNumber).subscribe(() => {});
      this._analyticsService.log('auth_resend_otp');
    }
  }

  startTimer() {
    this.resendTimer = 30;
    const secondsCounter = interval(1000);
    let subscription = secondsCounter.subscribe(() => {
      if (this.resendTimer > 0) {
        this.resendTimer = this.resendTimer - 1;
        this._ref.detectChanges();
      } else {
        subscription.unsubscribe();
      }
    });
  }

  back() {
    this._location.back();
  }

  async verifyOTP() {
    this._loaderService.showLoader();
    this.clicked = true;
    setTimeout(() => {
      if (this.otp) {
        this._authService
          .verifyOTP(this.verificationId, this.otp, this.country, this.phoneNumber)
          .subscribe({
            next: () => {
              this.clicked = false;
              this.isError = false;
              this._loaderService.hideLoader();
              this.checkUser();
            },
            error: (err) => {
              this.isError = true;
              this.clicked = false;
              this._loaderService.hideLoader();
              this._ref.detectChanges();
              this._authService.showError(err);
            },
          });

        this._analyticsService.log('auth_otp_continue');
      }
    }, 100);
  }
  checkUser() {
    this._store
      .select(getUser)
      .pipe(take(1))
      .subscribe((user) => {
        if (user.is_profile_created) {
          this._analyticsService.setUserProperties({
            user_id: user.user_id,
            display_name: user.display_name,
            phone_number: user.phone_number,
            country_code: user.country?.code,
            first_name: user.first_name,
            last_name: user.last_name,
          });
          if (user.user_id) {
            this._analyticsService.setUserID(user.user_id);
          }

          this._notificationService.navigateBasedOnNotificationPermissions();
        } else {
          this._router.navigateByUrl('/auth/create-account');
        }
      });
  }

  registerFirebaseListeners() {
    FirebaseAuthentication.addListener('phoneVerificationFailed', async (event) => {
      this.clicked = false;
      this._loaderService.hideLoader();
      this._authService.showError(new Error(event.message));
    });

    FirebaseAuthentication.addListener('phoneVerificationCompleted', async (event) => {
      if (!event.user) {
        this._authService.showError(new Error('User not found'));
        return;
      }
      this.clicked = false;
      this._loaderService.hideLoader();
      (await this._authService.userVerified(this.countryCode ?? this.country.code)).subscribe({
        next: async (token) => {
          if (token) {
            await this._authService.storeToken(token);
            this._store.dispatch(
              registerSuccess({
                token,
                phoneNumber: this.phoneNumber,
                country: this.country,
              }),
            );
            this.checkUser();
          }
        },
      });
    });

    FirebaseAuthentication.addListener('phoneCodeSent', async () => {
      this._loaderService.hideLoader();
      this.startTimer();
    });
  }
}
