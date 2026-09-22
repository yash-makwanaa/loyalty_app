import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import {
  Room,
  RemoteTrack,
  RemoteTrackPublication,
  RemoteParticipant,
  RemoteAudioTrack,
  createLocalAudioTrack,
  LocalAudioTrack,
  TranscriptionSegment,
  Participant,
} from 'livekit-client';
import { BehaviorSubject, firstValueFrom, map, Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

interface ChatMessage {
  id: string;
  timestamp: number;
  message: string;
  role: 'assistant' | 'user';
  participantId: string;
}

@Injectable({
  providedIn: 'root',
})
export class LivekitService {
  private room = new Room();
  private localAudioTrack: LocalAudioTrack | null = null;
  private transcriptsMap = new Map<string, ChatMessage>();
  private transcriptsSubject = new BehaviorSubject<ChatMessage[]>([]);
  public transcriptions$ = this.transcriptsSubject.asObservable();
  onBotAudioReceived?: (track: RemoteAudioTrack) => void;
  private _http = inject(HttpClient);
  private dialog = inject(MatDialog);
  private _route = inject(Router);
  private isBotSpeaking = false;
  private shouldShowThinking = false;

  constructor() {}

  handleTranscription = (segments: TranscriptionSegment[], participant?: Participant) => {
    if (!participant) return;
    const newMessages: ChatMessage[] = [];
    const isAgent = participant.identity.startsWith('agent');

    segments.forEach((segment) => {
      const message: ChatMessage = {
        id: segment.id,
        timestamp: Date.now(),
        message: segment.final ? segment.text : `${segment.text} ...`,
        role: isAgent ? 'assistant' : 'user',
        participantId: '',
      };
      newMessages.push(message);
    });
    this.transcriptsMap.clear();
    newMessages.forEach((msg) => this.transcriptsMap.set(msg.id, msg));
    this.transcriptsSubject.next([...newMessages]);
    if (segments[0]?.final) {
      if (!isAgent) {
        this.shouldShowThinking = true;
      } else {
        this.shouldShowThinking = false;
        setTimeout(() => {
          this.transcriptsMap.clear();
          this.transcriptsSubject.next([]);
        }, 2000);
      }
    }
  };

  async connectToRoom(
    url: string,
    token: string,
    onBotAudioReceived?: (track: RemoteAudioTrack) => void,
  ) {
    this.onBotAudioReceived = onBotAudioReceived;

    this.room.on(
      'trackSubscribed',
      (track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
        if (track.kind === 'audio') {
          const audioTrack = track as RemoteAudioTrack;
          this.shouldShowThinking = false;
          this.shouldShowThinking = false;
          this.onBotAudioReceived?.(audioTrack);
        }
      },
    );

    this.room.on('transcriptionReceived', this.handleTranscription);

    try {
      await this.room.connect(url, token);
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.disconnectRoom();
        return this.retryConnection(url);
      }
      return;
    }
  }

  async disconnectRoom() {
    if (this.room) {
      await this.room.disconnect();
      this._route.navigate(['/ai'], { replaceUrl: true });
    } else {
      return;
    }
  }

  async retryConnection(url: string): Promise<void> {
    const newToken = await firstValueFrom(this.getToken());
    if (newToken) {
      await this.connectToRoom(url, newToken, this.onBotAudioReceived);
    }
  }

  async startRecording() {
    await navigator.mediaDevices.getUserMedia({ audio: true });

    this.localAudioTrack = await createLocalAudioTrack();

    if (this.localAudioTrack && this.room) {
      await this.room.localParticipant.publishTrack(this.localAudioTrack);
    }
  }

  async stopRecording() {
    if (this.localAudioTrack && this.room) {
      await this.room.localParticipant.unpublishTrack(this.localAudioTrack);
    }
  }

  getToken(): Observable<string> {
    const storedToken = localStorage.getItem('livekit_token');
    if (storedToken && this.isTokenValid(storedToken)) {
      return of(storedToken);
    }

    return this._http
      .get<{ room_access_token: string }>(`${environment.baseUrl}/user/room/auth-token/`)
      .pipe(
        map((response) => {
          const token = response.room_access_token;
          localStorage.setItem('livekit_token', token);
          return token;
        }),
      );
  }

  isTokenValid(token: string): boolean {
    const decoded: any = jwtDecode(token);
    const now = Math.floor(Date.now() / 1000);
    return decoded.exp && decoded.exp > now;
  }
}
