import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  constructor() {}

  async setItem(key: string, value: any) {
    window.localStorage.setItem(key, JSON.stringify(value));
    await Preferences.set({
      key: key,
      value: JSON.stringify(value),
    });
  }

  async getItem<T>(key: string): Promise<T | null> {
    const val = await Preferences.get({ key });
    if (val.value) {
      return JSON.parse(val.value) as T;
    }
    return null;
  }

  async clear(): Promise<any> {
    await Preferences.clear();
    window.localStorage.clear();
  }

  async removeItem(key: string): Promise<any> {
    await Preferences.remove({ key });
  }
}
