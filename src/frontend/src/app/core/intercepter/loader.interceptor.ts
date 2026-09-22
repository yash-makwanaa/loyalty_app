import { Injectable, inject } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpContextToken,
} from '@angular/common/http';
import { Observable, finalize } from 'rxjs';
import { LoaderService } from '../services/loader.service';
export const HIDE_LOADER_ON_RESPONSE = new HttpContextToken<boolean>(() => false);
export const SHOW_LOADER = new HttpContextToken<boolean>(() => false);
@Injectable()
export class LoaderInterceptor implements HttpInterceptor {
  private _loaderService = inject(LoaderService);

  constructor() {}
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (req.context.get(SHOW_LOADER)) {
      this._loaderService.showLoader();
    }
    return next.handle(req).pipe(
      finalize(() => {
        if (req.context.get(SHOW_LOADER)) {
          this._loaderService.hideLoader();
        }
      }),
    );
  }
}
