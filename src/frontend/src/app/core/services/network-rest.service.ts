import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NetworkRestService {
  private _snackBar = inject(MatSnackBar);
  constructor() {}

  showError(err: Error) {
    if (err.message) this._snackBar.open(err.message, 'CANCEL');
  }

  public handleError(body: HttpErrorResponse | any) {
    let errorMessage: string;
    if (body instanceof HttpErrorResponse) {
      const errBody = body.error || '';
      const err = errBody || JSON.stringify(errBody);
      errorMessage = err.errors?.[0].message;
      if (body.status === 0) errorMessage = '';
      if (body.status === 409) errorMessage = 'Account is already linked.';
    } else {
      errorMessage = 'Unknown Error. Please try again.';
    }
    return throwError(() => new Error(errorMessage));
  }

  public responseParser(body: HttpErrorResponse | any) {
    if (body instanceof HttpErrorResponse) {
      const errBody = body.error || '';
      const err = errBody || JSON.stringify(errBody);
      throw new Error(err);
    }
    return body;
  }

  public async getHttpOptions(): Promise<any> {
    const { StorageService } = await import('./storage.service');
    const { inject } = await import('@angular/core');
    const storageService = inject(StorageService);
    const token = await storageService.getItem<any>('TOKEN');
    
    return {
      headers: {
        'Content-Type': 'application/json',
        ...(token?.access_token ? { Authorization: `Bearer ${token.access_token}` } : {}),
      },
    };
  }
}
