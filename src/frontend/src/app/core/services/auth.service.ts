import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Auth, signOut } from '@angular/fire/auth';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { Device as CapacitorDevice } from '@capacitor/device';
import { Store } from '@ngrx/store';
import {
  BehaviorSubject,
  Observable,
  Observer,
  catchError,
  map,
  of,
  switchMap,
  take,
  tap,
} from 'rxjs';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { environment } from 'src/environments/environment';
import { logout } from '../+state/clear-state.actions';
import { UserDto } from '../dto/user-dto';
import { Country, Device, IpInfo, IpInfoApiResponse, Token, User } from '../interfaces/user';
import { NetworkRestService } from './network-rest.service';
import { StorageService } from './storage.service';
import { registerSuccess } from 'src/app/views/onboarding/state/user.actions';

@Injectable({
  providedIn: 'root',
})
export class AuthService extends NetworkRestService {
  private readonly TOKEN = 'TOKEN';
  private readonly REFERRAL_CODE = 'REFERRAL_CODE';
  private _device: Device = {};
  private _token$: BehaviorSubject<Token | null> = new BehaviorSubject<Token | null>(null);
  private _http = inject(HttpClient);
  private _storageService = inject(StorageService);
  private _firebase = inject(Auth);
  private _store = inject(Store<AppState>);
  private _router = inject(Router);

  async isAuthenticated() {
    const token = await this._storageService.getItem<Token>(this.TOKEN);
    return token;
  }

  async isProfileCreated() {
    const token = await this._storageService.getItem<Token>(this.TOKEN);
    return token?.is_profile_created;
  }

  constructor() {
    super();
    this._storageService.getItem<Token>(this.TOKEN).then((token) => {
      this._token$?.next(token);
    });
  }

  getIpInfo(): Observable<IpInfo> {
    return this._http.get<IpInfoApiResponse>('https://ipinfo.io/json').pipe(
      map((x) => {
        const ipInfo: IpInfo = {
          ip: x.ip,
          countryCode: x.country,
        };
        return ipInfo;
      }),
      catchError(this.handleError),
    );
  }

  sendOTP(phoneNumber: string): Observable<void> {
    return new Observable<void>((observer) => {
      FirebaseAuthentication.signOut().then(() => {
        FirebaseAuthentication.signInWithPhoneNumber({ phoneNumber })
          .then(() => {})
          .catch((err) => {
            observer.error(err);
            observer.complete();
          });
      });
    });
  }

  verifyOTP(
    verificationId: string,
    code: string,
    country: Country,
    phoneNumber?: string,
  ): Observable<Token> {
    return new Observable<Token>((observer) => {
      FirebaseAuthentication.confirmVerificationCode({
        verificationId: verificationId,
        verificationCode: code,
      })
        .then(async () => {
          (await this.userVerified(country.code)).subscribe({
            next: async (token) => {
              if (token) {
                this._store.dispatch(
                  registerSuccess({
                    token,
                    phoneNumber: phoneNumber,
                    country: country,
                  }),
                );
                await this.storeToken(token);
                observer.next(token);
                observer.complete();
              } else {
                observer.error(new Error('Token not found'));
                observer.complete();
              }
            },
            error: (error) => {
              observer.error(error);
              observer.complete();
            },
          });
        })
        .catch((err) => {
          observer.error(err);
          observer.complete();
        });
    });
  }

  async userVerified(countryCode: string): Promise<Observable<Token | null>> {
    const currentUser = (await FirebaseAuthentication.getCurrentUser()).user;
    if (!currentUser) {
      return of(null);
    }
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const result = await FirebaseAuthentication.getIdToken();
    const id_token = result.token;

    if (Capacitor.getPlatform() === 'web' || Capacitor.getPlatform() === 'ios') {
      this._device.carrier = this._device.carrier ?? 'Unknown';
      this._device.device_identifier = this._device.device_identifier ?? Math.random().toString();
      this._device.name = this._device.name ?? 'Unknown';
    }
    this._storageService.setItem('device', this._device);
    this._device.device_identifier = Math.random().toString();

    return this._http.post<Token>(`${environment.baseUrl}/user/register/`, {
      id_token: id_token,
      device: this._device,
      country_code: countryCode,
      timezone: timezone,
    });
  }

  updateProfile(userId: string, userDto: UserDto): Observable<User> {
    return this._http.post<any>(`${environment.baseUrl}/user/${userId}/`, userDto).pipe(
      switchMap(async (x) => {
        var token = await this._storageService.getItem<Token>(this.TOKEN);
        if (token) {
          token.is_profile_created = true;
          await this.storeToken(token);
        }
        return x;
      }),
      map((x) => {
        const user: User = {
          display_name: userDto.first_name,
          user_id: x.user_id,
          is_profile_created: x.is_profile_created,
          first_name: x.first_name || userDto.first_name, // Include first_name from response or fallback to DTO
        };
        return user;
      }),
      catchError(this.handleError),
    );
  }

  refreshToken() {
    return this._http
      .post<any>(`${environment.baseUrl}/user/refresh-token/`, {
        refresh: this._token$.value?.refresh_token,
      })
      .pipe(
        tap((token) => {
          this.storeAccessToken(token);
        }),
        catchError(this.handleError),
      );
  }

  async logout() {
    const token = await this._storageService.getItem<Token>(this.TOKEN);
    return this._http.put<void>(`${environment.baseUrl}/user/${token?.user_id}/`, {}).subscribe({
      next: async (_) => {
        await signOut(this._firebase);
        await this._storageService.clear();
        this._store.dispatch(logout());
        this._token$.next(null);
        this._router.navigate(['auth'], { replaceUrl: true });
      },
      error: (error) => {
        catchError(this.handleError);
      },
    });
  }

  async forceLogout() {
    await this._storageService.clear();
    this._store.dispatch(logout());
    this._token$.next(null);
    this._router.navigate(['auth'], { replaceUrl: true });
  }

  sendFCMToken(userId: string, fcm_token: string) {
    return this._http
      .post<void>(`${environment.baseUrl}/user/${userId}/enable-notif/`, {
        fcm_token: fcm_token,
      })
      .pipe(catchError(this.handleError));
  }

  async storeAccessToken(token: any) {
    const oldToken = await this._storageService.getItem<Token>(this.TOKEN);
    if (oldToken) {
      const newToken = { ...oldToken, access_token: token.access };
      await this.storeToken(newToken);
    }
  }

  async storeToken(token: Token) {
    await this._storageService.setItem(this.TOKEN, token);
    this._token$.next(token);
  }

  getAccessToken() {
    return this._token$.value?.access_token;
  }

  async setDeviceId(deviceId: string) {
    this._device.device_identifier = deviceId;
  }

  async setCarrier(carrier: string) {
    this._device.carrier = carrier;
  }

  async setDevice() {
    const languageCode = await CapacitorDevice.getLanguageCode();
    const info = await CapacitorDevice.getInfo();
    this._device.language_code = languageCode.value;
    this._device.platform = info.platform;
    this._device.operating_system = info.operatingSystem;
    this._device.model = info.model;
    this._device.name = info.name;
    this._device.manufacturer = info.manufacturer;
  }

  async setReferralCode(referralCode: string) {
    await this._storageService.setItem(this.REFERRAL_CODE, referralCode);
  }

  async getReferralCode(): Promise<string | null> {
    return await this._storageService.getItem(this.REFERRAL_CODE);
  }
}
