import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable, of, shareReplay } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class DailyBriefingService {
  private _http = inject(HttpClient);
  private audio: HTMLAudioElement | null = null;
  private response$: Observable<{ summary: string; audio_url: string }> | null = null;

  fetchSummary(): Observable<{ summary: string; audio_url: string }> {
    if (!this.response$) {
      this.response$ = this._http
        .get<{ summary: string; audio_url: string }>(`${environment.baseUrl}/insight-hub/summary/`)
        .pipe(shareReplay(1));
    }
    return this.response$;
  }

  playAudioTranscript(url: string) {
    // Always create a new audio element for each playback
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      if (document.body.contains(this.audio)) {
        document.body.removeChild(this.audio);
      }
      this.audio = null;
    }
    this.audio = new Audio();
    // Attach to DOM for Web Audio API compatibility
    if (!document.body.contains(this.audio)) {
      this.audio.style.display = 'none';
      document.body.appendChild(this.audio);
      console.log('[LIPSYNC] Audio element attached to DOM');
    }
    this.audio.volume = 1.0;
    this.audio.src = url;
    this.audio.load();
    this.audio.play();
  }

  playAudio() {
    if (this.audio) this.audio.play();
  }

  pauseAudio() {
    if (this.audio) this.audio.pause();
  }

  resumeAudio() {
    if (this.audio) this.audio.play();
  }
  isPlaying(): boolean {
    return !!(this.audio && !this.audio.paused && !this.audio.ended);
  }

  stopAudio() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio.src = '';
      if (document.body.contains(this.audio)) {
        document.body.removeChild(this.audio);
      }
      this.audio = null;
    }
  }

  getAudioElement(): HTMLAudioElement | null {
    return this.audio;
  }
}
