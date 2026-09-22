import { Injectable, signal, computed } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  private apiCount = signal(0);
  private readonly isLoadingSignal = signal(false);

  readonly isLoading$ = toObservable(this.isLoadingSignal);

  showLoader(): void {
    if (this.apiCount() === 0) {
      this.isLoadingSignal.set(true);
    }
    this.apiCount.update((count) => count + 1);
  }

  hideLoader(): void {
    this.apiCount.update((count) => Math.max(0, count - 1));

    if (this.apiCount() === 0) {
      // Small delay to prevent flickering
      setTimeout(() => {
        this.isLoadingSignal.set(false);
      }, 300);
    }
  }
}
