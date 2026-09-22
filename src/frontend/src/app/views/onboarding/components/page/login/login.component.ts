import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatBottomSheet, MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, take } from 'rxjs';
import { Country, User } from 'src/app/core/interfaces/user';
import { LoaderService } from 'src/app/core/services/loader.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { CountryCodeComponent } from 'src/app/shared/components/element/country-code/country-code.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import CountryCodeList from '../../../../../../assets/json/country-codes.json';
import { updateUserCountry } from '../../../state/user.actions';
import { getUser } from '../../../state/user.selector';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { AuthService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatBottomSheetModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    RouterModule,
    HeaderComponent,
    CountryCodeComponent,
  ],
})
export class LoginComponent implements OnInit, OnDestroy {
  country: Country = {
    name: 'India',
    dial_code: '+91',
    code: 'IN',
    src: 'assets/images/flags/IN.png',
  };
  clicked: boolean = false;
  user$?: Observable<User | null>;
  dynamicElement: any;
  countryCode: string;
  countryList = CountryCodeList;
  private _bottomSheet = inject(MatBottomSheet);
  private _router = inject(Router);
  private _formBuilder = inject(FormBuilder);
  private _analyticsService = inject(AnalyticsService);
  private _store = inject(Store<AppState>);
  private _ref = inject(ChangeDetectorRef);
  private _loaderService = inject(LoaderService);
  private _authService = inject(AuthService);
  private _notificationService = inject(NotificationService);

  constructor() {
    this.countryCode = this._router.getCurrentNavigation()?.extras?.state?.['countryCode'];
    this.getCountry(this.countryCode);
    this.registerFirebaseListeners();
  }

  ngOnInit(): void {
    this._store
      .select(getUser)
      .pipe(take(1))
      .subscribe((user) => {
        if (user?.phone_number) this.loginFormGroup.get('phone')?.patchValue(user.phone_number);
      });

    this.loginFormGroup.controls['phone'].valueChanges.subscribe({
      next: (value: any) => {
        this.phoneValidate(value);
      },
    });
  }

  getCountry(countryCode: string) {
    const country = this.countryList.find((country) => country.code === countryCode);
    if (country) {
      this.country = country;
      this._store.dispatch(updateUserCountry({ country: this.country }));
    }
  }

  ngOnDestroy(): void {
    FirebaseAuthentication.removeAllListeners();
  }

  loginFormGroup: FormGroup = this._formBuilder.group({
    phone: new FormControl<string>('', [
      Validators.required,
      Validators.minLength(7),
      Validators.maxLength(12),
    ]),
    check: new FormControl<boolean>(false, Validators.requiredTrue),
  });

  phoneValidate(data: string) {
    let regex = new RegExp('^[0-9]+$');
    let keyValue = data || '';
    if (!regex.test(keyValue)) {
      keyValue = keyValue.slice(0, keyValue.length - 1).replace(/\./g, '');
      keyValue = keyValue.slice(0, 12).replace(/\./g, '');
      this.loginFormGroup.patchValue(
        {
          phone: keyValue,
        },
        {
          emitEvent: false,
        },
      );
    }
  }

  openBottomSheet(): void {
    const bottomSheetRef = this._bottomSheet.open(CountryCodeComponent);

    bottomSheetRef.afterDismissed().subscribe((country) => {
      if (country) {
        this.country = country;
        this._ref.detectChanges();
        this._analyticsService.log('auth_country_code_selected', {
          countryCode: this.country.dial_code,
        });
      }
    });
  }

  async onSubmit() {
    this._loaderService.showLoader();
    this.clicked = true;
    const phoneNumber = this.loginFormGroup.get('phone')?.value;
    if (this.country) {
      this._authService.sendOTP(`${this.country.dial_code}${phoneNumber}`).subscribe(() => {});
    }

    this._analyticsService.log('auth_phone_number_continue', {
      phoneNumber,
      countryCode: this.country.dial_code,
    });
  }

  registerFirebaseListeners() {
    FirebaseAuthentication.addListener('phoneVerificationFailed', async (event) => {
      this.clicked = false;
      this._loaderService.hideLoader();
      this._authService.showError(new Error(event.message));
    });

    FirebaseAuthentication.addListener('phoneVerificationCompleted', async (event) => {
      if (event.user) {
        console.log(event.user);
      } else {
        this._authService.showError(new Error('User not found'));
      }
      this.clicked = false;
      this._loaderService.hideLoader();
      this.checkUser();
    });

    FirebaseAuthentication.addListener('phoneCodeSent', async (event) => {
      this._loaderService.hideLoader();
      const phoneNumber = this.loginFormGroup.get('phone')?.value;
      this._router.navigate(['/auth/verify-otp'], {
        state: {
          country: this.country,
          countryCode: this.countryCode,
          verificationId: event.verificationId,
          phoneNumber: phoneNumber,
        },
      });
    });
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
}
