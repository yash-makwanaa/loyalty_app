import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  catchError,
  filter,
  from,
  lastValueFrom,
  switchMap,
  take,
  throwError,
} from 'rxjs';
import { NotificationService } from 'src/app/shared/services/notification.service';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AddTokenInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  #refreshTokenSubject$: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  public _authService = inject(AuthService);
  private _notificationService = inject(NotificationService);
  constructor() {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return from(this._handle(request, next));
  }

  private async _handle(request: HttpRequest<any>, next: HttpHandler) {
    const accessToken = this._authService.getAccessToken();
    if (accessToken) {
      request = this._addToken(request, accessToken);
    }

    const promise = await lastValueFrom(
      next.handle(request).pipe(
        catchError((error) => {
          if (error instanceof HttpErrorResponse && error.status === 401) {
            return this._handle401Error(request, next);
          } else {
            return throwError(() => error);
          }
        }),
      ),
    );
    return promise;
  }

  private _addToken(request: HttpRequest<any>, token: string) {
    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  private _handle401Error(request: HttpRequest<any>, next: HttpHandler) {
    if (request.url.includes('refresh-token')) {
      this.#refreshTokenSubject$.next(null);
      this._authService.forceLogout();
      this._notificationService.removeListeners();
    }
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.#refreshTokenSubject$.next(null);

      return this._authService.refreshToken().pipe(
        switchMap((token: any) => {
          this.isRefreshing = false;
          this.#refreshTokenSubject$.next(token.access);
          return next.handle(this._addToken(request, token.access));
        }),
      );
    } else {
      return this.#refreshTokenSubject$.pipe(
        filter((token) => token != null),
        take(1),
        switchMap((token) => {
          return next.handle(this._addToken(request, token));
        }),
      );
    }
  }
}
