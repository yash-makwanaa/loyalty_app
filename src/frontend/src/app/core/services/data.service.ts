import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, NgZone, inject } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Store } from '@ngrx/store';
import { gzip } from 'pako';
import { Observable, catchError, map, take } from 'rxjs';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { DialogComponent } from 'src/app/shared/components/element/dialog/dialog.component';
import { ErrorComponent } from 'src/app/shared/components/element/error/error.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { DataConnectionComponent } from 'src/app/views/connection/components/elements/data-connection/data-connection.component';
import {
  setUpAccountInProcess,
  setUpAccountSuccess,
  verifyCode,
} from 'src/app/views/connection/state/data.actions';
import { environment } from 'src/environments/environment';
import { MyData, OAuthWebViewPlugin, WebView } from 'src/plugins/nativePlugins';
import { Event, getResEndpoint } from '../interfaces/event';
import { Account, Category, Platform } from '../interfaces/platform';
import { Point, Reward } from '../interfaces/reward';
import { Item, Reminder, Task, Todo, User, Wallet } from '../interfaces/user';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';
import { FirebaseAuthentication, ProviderId } from '@capacitor-firebase/authentication';

declare const minify: any;

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private _http = inject(HttpClient);
  private _authService = inject(AuthService);
  private _store = inject(Store<AppState>);
  private _bottomSheet = inject(MatBottomSheet);
  private _ngZone = inject(NgZone);
  private _analyticsService = inject(AnalyticsService);
  private _storageService = inject(StorageService);
  private _dialog = inject(MatDialog);

  constructor() {}

  private _base64ToBlob(base64: string, type: string): Blob {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return new Blob([bytes], { type });
  }

  private async _sendBlobFromCache(fileName: string, resEndpoint: string, platform: Platform) {
    const contents = await Filesystem.readFile({
      path: fileName,
      directory: Directory.Cache,
    });
    const file = this._base64ToBlob(contents.data as string, 'application/zip');
    const formData = new FormData();
    formData.append('document', file, fileName);

    const headers = new HttpHeaders({
      enctype: 'multipart/form-data',
    });

    this._http
      .post<Event[]>(`${environment.baseUrl}/${resEndpoint}`, formData, {
        headers: headers,
      })
      .pipe(catchError(this._authService.handleError))
      .subscribe({
        next: () => {
          this._ngZone.runGuarded(() => {
            this._store.dispatch(setUpAccountSuccess({ platform: platform }));
          });
        },
        error: (err) => {
          // If the above post api fails then the web view not closes,
          // so to close the webview we clear the events data
          WebView.show({ events: '[]', platform: JSON.stringify(platform) }, (x) => {});
          this._ngZone.run(() => {
            this._bottomSheet.open(ErrorComponent, {
              data: { error1: true, message: err },
            });
          });
        },
      });
  }

  private _setUpConnection(platform: Platform) {
    this._analyticsService.log('consent_given', { platform_name: platform.display_name });
    this.getConnectData(platform.platform_key).subscribe(async (data) => {
      if (platform.connection_type == 'api') {
        if (platform.platform_key == 'gmail') {
          FirebaseAuthentication.linkWithGoogle()
            .then((result) => {
              this._store.dispatch(
                verifyCode({
                  platform,
                  queryParameters: `code=${result.credential?.serverAuthCode}`,
                }),
              );
              FirebaseAuthentication.unlink({ providerId: ProviderId.GOOGLE });
            })
            .catch((err) => {
              this._bottomSheet.open(ErrorComponent, {
                data: { error1: true },
              });
            });
        } else {
          const oauthUrl = data.connect_url.split('?');
          const params = new URLSearchParams(oauthUrl[1]);
          const redirectUrl = decodeURIComponent(
            params.get('redirect_uri') ?? params.get('openid.return_to') ?? '',
          );
          OAuthWebViewPlugin.show(
            {
              oauthUrl: data.connect_url,
              redirectUrl,
            },
            (res) => {
              if (res?.data) {
                const authorizedUrl = res.data.split('?');
                const queryParameters = authorizedUrl[1];
                this._ngZone.run((x) => {
                  this._store.dispatch(
                    verifyCode({ platform, queryParameters, extraParams: data.extra_params }),
                  );
                });
              }
            },
          )
            .then((res) => {
              if (res?.data) {
                const authorizedUrl = res.data.split('?');
                const queryParameters = authorizedUrl[1];
                this._ngZone.run((x) => {
                  this._store.dispatch(
                    verifyCode({ platform, queryParameters, extraParams: data.extra_params }),
                  );
                });
              }
            })
            .catch((e) => {
              this._bottomSheet.open(ErrorComponent, {
                data: { error1: true },
              });
            });
        }
      } else {
        this._processEvents([data], platform, false);
      }
    });
  }

  setUpDataConnection(platform: Platform, is_consent?: boolean) {
    if (is_consent === false) {
      this._setUpConnection(platform);
    } else {
      const dataBottomSheetRef = this._bottomSheet.open(DataConnectionComponent, {
        data: { platform: platform },
      });
      dataBottomSheetRef
        .afterDismissed()
        .pipe(take(1))
        .subscribe((consent) => {
          if (consent === true) {
            this._setUpConnection(platform);
          } else if (consent == false) {
            this._analyticsService.log('consent_denied', { platform_name: platform.display_name });
            const errorBottomSheet = this._bottomSheet.open(ErrorComponent, {
              data: { error2: true },
            });
          }
        });
    }
  }

  private openDialog(platform: Platform): void {
    const dialogRef = this._dialog.open(DialogComponent, {
      data: {
        title: 'Sync in progress!',
        content:
          "We're processing your data export from Google and will send you a reminder once it's complete.",
      },
      disableClose: true,
      autoFocus: false,
    });
    dialogRef.afterClosed().subscribe((result) => {
      this._store.dispatch(setUpAccountInProcess({ platform: platform }));
    });
  }

  // Processes the events natively.
  // On getting data from the call back process the data.
  async _processEvents(events: Event[], platform: Platform, checkForEndOfScrape = true) {
    WebView.show(
      {
        events: JSON.stringify(events),
        platform: JSON.stringify(platform),
      },
      async (myData) => {
        if (myData?.event) {
          const event = myData.event;
          const resEndpoint = getResEndpoint(event);
          if (resEndpoint) {
            if (
              event.interceptor?.length > 0 &&
              event.interceptor?.[0].response_type === 'blob' &&
              myData.status !== 'ongoing'
            ) {
              if (myData?.data) {
                await this._sendBlobFromCache(myData.data, resEndpoint, platform);
              }
            } else if (checkForEndOfScrape && myData.endOfScrape && event.is_global_exit) {
              this._scrapingDidEnd(resEndpoint, platform);
            } else {
              if (myData?.data || myData.status === 'ongoing') {
                this._processData(resEndpoint, platform, myData);
              }
              if (myData.status === 'ongoing') {
                this.openDialog(platform);
              }
            }
          }
        }
      },
    ).catch(() => {
      this._bottomSheet.open(ErrorComponent, {
        data: { error1: true },
      });
    });
  }

  // It sends the data received from the native code to the end point mentioned
  _processData(resEndpoint: string, platform: Platform, myData: MyData) {
    let encodedData = this._minifyHTML(myData?.data);
    // Call the server with the given resEndpoint and the data.
    this._http
      .post<Event[]>(`${environment.baseUrl}/${resEndpoint}`, {
        document: encodedData,
        endOfScrape: myData.endOfScrape,
      })
      .pipe(catchError(this._authService.handleError))
      .subscribe({
        next: async (response) => {
          if (response.constructor !== Array || !response || response.length === 0) {
            // Do nothing ???
          } else {
            // Process the events received in response
            await this._processEvents(response, platform);
          }
        },
        error: (err) => {
          // If the above post api fails then the web view not closes,
          // so to close the webview we clear the events data
          WebView.show({ events: '[]', platform: JSON.stringify(platform) }, (x) => {});
          this._ngZone.run(() => {
            this._bottomSheet.open(ErrorComponent, {
              data: { error1: true, message: err },
            });
          });
        },
      });
  }

  _minifyHTML(data?: string) {
    if (data && data.length > 0) {
      var minifiedHTML = minify(data, {
        removeAttributeQuotes: true,
        removeComments: true,
        minifyJS: true,
        minifyCSS: true,
      });

      const compressedHTML = gzip(minifiedHTML);
      return btoa(String.fromCharCode(...new Uint8Array(compressedHTML)));
    } else {
      return undefined;
    }
  }

  _scrapingDidEnd(resEndpoint: string, platform: Platform) {
    this._http
      .post<void>(`${environment.baseUrl}/${resEndpoint}`, {
        endOfScrape: true,
      })
      .pipe(catchError(this._authService.handleError))
      .subscribe({
        next: () => {
          this._ngZone.runGuarded(() => {
            this._store.dispatch(setUpAccountSuccess({ platform: platform }));
          });
        },
        error: (err) => {
          // If the above post api fails then the web view not closes,
          // so to close the webview we clear the events data
          WebView.show({ events: '[]', platform: JSON.stringify(platform) }, (x) => {});
          this._ngZone.run(() => {
            this._bottomSheet.open(ErrorComponent, {
              data: { error1: true, message: err },
            });
          });
        },
      });
  }

  getPlatformData(platform: string) {
    return this._http
      .get<any>(`${environment.baseUrl}/${platform}/view/`)
      .pipe(catchError(this._authService.handleError));
  }

  getPlatformDetails(platform: string) {
    return this._http
      .get<any>(`${environment.baseUrl}/${platform}/records/`)
      .pipe(catchError(this._authService.handleError));
  }

  getSubPlatformHistory(platform: string, subplatform: string, page: number) {
    return this._http
      .get<any>(
        `${environment.baseUrl}/${platform}/records/?selector=${subplatform}&limit=20&offset=${
          (page - 1) * 20
        }`,
      )
      .pipe(catchError(this._authService.handleError));
  }

  getPlatformHistory(platform: string, page: number) {
    return this._http
      .get<any>(`${environment.baseUrl}/${platform}/records/?limit=20&offset=${(page - 1) * 20}`)
      .pipe(catchError(this._authService.handleError));
  }

  getConnectData(platform: string): Observable<Event> {
    return this._http.get<Event>(`${environment.baseUrl}/${platform}/connect/`).pipe(
      map((x) => {
        return x;
      }),
      catchError(this._authService.handleError),
    );
  }

  getPlatformsData(): Observable<{
    categories: Category[];
    labels: Category[];
    user_info: User;
    login_bonus: number;
  }> {
    return this._http
      .get<any>(`${environment.baseUrl}/connect-hub/`)
      .pipe(catchError(this._authService.handleError));
  }

  verifyCode(platform: Platform, queryParameters: string, extraParams?: any): Observable<Account> {
    return this._http
      .post<any>(`${environment.baseUrl}/${platform.platform_key}/verify-code/`, {
        queryParameters,
        extraParams,
      })
      .pipe(catchError(this._authService.handleError));
  }

  deactivateAccount(platform: string, email: string): Observable<Account> {
    return this._http
      .post<any>(`${environment.baseUrl}/${platform}/deactivate-account/`, { user_email: email })
      .pipe(catchError(this._authService.handleError));
  }

  getProfile(userId: string): Observable<User> {
    return this._http.get<any>(`${environment.baseUrl}/user/${userId}/`).pipe(
      map((res) => {
        const user: User = {
          user_id: userId,
          first_name: res.first_name,
          last_name: res.last_name,
          date_of_birth: res.date_of_birth,
          postal_code: res.postal_code,
          gender: res.gender,
          iso_code: res.iso_code,
          phone_number: res.phone_number,
        };
        return user;
      }),
      catchError(this._authService.handleError),
    );
  }

  getWallets(): Observable<{ wallets: Wallet[]; total: number }> {
    return this._http
      .get<any>(`${environment.baseUrl}/web3/view/`)
      .pipe(catchError(this._authService.handleError));
  }

  getRewards(): Observable<Reward> {
    return this._http
      .get<any>(`${environment.baseUrl}/reward/`)
      .pipe(catchError(this._authService.handleError));
  }

  getPlatformRewards(platform: string): Observable<Point> {
    return this._http.get<any>(`${environment.baseUrl}/reward/${platform}/`).pipe(
      map((res) => res.points),
      catchError(this._authService.handleError),
    );
  }

  getMyRewards(page: number, filter: string = ''): Observable<any> {
    return this._http
      .get<any>(
        `${environment.baseUrl}/reward/view/?limit=10&offset=${(page - 1) * 10}&filter=${filter}`,
      )
      .pipe(
        map((res) => res),
        catchError(this._authService.handleError),
      );
  }

  getDailyRewards(): Observable<number> {
    return this._http.post<any>(`${environment.baseUrl}/reward/daily/`, {}).pipe(
      map((res) => res.total_rewards),
      catchError(this._authService.handleError),
    );
  }

  deleteAccount(userId: string): Observable<any> {
    return this._http
      .delete<any>(`${environment.baseUrl}/user/${userId}/`, {})
      .pipe(catchError(this._authService.handleError));
  }

  getReminders(): Observable<Reminder[]> {
    return this._http
      .get<any>(`${environment.baseUrl}/task-hub/reminders/`, {})
      .pipe(catchError(this._authService.handleError));
  }

  removeReminder(id: string): Observable<void> {
    return this._http
      .delete<any>(`${environment.baseUrl}/task-hub/reminders/${id}`, {})
      .pipe(catchError(this._authService.handleError));
  }

  getTask(): Observable<Task[]> {
    return this._http
      .get<any>(`${environment.baseUrl}/task-hub/alerts`, {})
      .pipe(catchError(this._authService.handleError));
  }

  deleteTask(alertId: string): Observable<void> {
    return this._http.put<void>(`${environment.baseUrl}/task-hub/alerts/${alertId}`, {});
  }

  getTodos(): Observable<Todo[]> {
    return this._http
      .get<Todo[]>(`${environment.baseUrl}/task-hub/to-dos/`, {})
      .pipe(catchError(this._authService.handleError));
  }

  getTodoItems(id: string): Observable<Item[]> {
    return this._http
      .get<Item[]>(`${environment.baseUrl}/task-hub/to-dos/${id}`, {})
      .pipe(catchError(this._authService.handleError));
  }

  removeTodo(id: string): Observable<void> {
    return this._http
      .post<void>(`${environment.baseUrl}/task-hub/to-dos/${id}`, {})
      .pipe(catchError(this._authService.handleError));
  }
}
