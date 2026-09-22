import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { Insight } from 'src/app/core/interfaces/platform';
import { AuthService } from 'src/app/core/services/auth.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class InsightsService {
  constructor(private _http: HttpClient, private _authService: AuthService) {}

  getInsights(platform: string): Observable<Insight[]> {
    return this._http
      .get<Insight[]>(`${environment.baseUrl}/${platform}/insights/`)
      .pipe(catchError(this._authService.handleError));
  }
}
