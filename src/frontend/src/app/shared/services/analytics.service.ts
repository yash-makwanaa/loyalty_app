import { Injectable, inject } from '@angular/core';
import { Analytics, logEvent, setUserId, setUserProperties } from '@angular/fire/analytics';

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private _analytics = inject(Analytics);
  constructor() {}

  setUserID(userId: string | null) {
    setUserId(this._analytics, userId);
  }

  public setUserProperties(eventParams: { [key: string]: any }) {
    setUserProperties(this._analytics, eventParams);
  }

  public log(event: string, eventParams?: { [key: string]: any }) {
    logEvent(this._analytics, event, eventParams);
  }
}
