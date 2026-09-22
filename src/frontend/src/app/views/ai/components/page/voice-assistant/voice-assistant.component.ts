import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnInit,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { ChatMessage, LocalAudioTrack, RemoteAudioTrack } from 'livekit-client';
import { LivekitService } from '../../../services/livekit.service';
import { environment } from 'src/environments/environment.staging';
import { animate, style, transition, trigger } from '@angular/animations';
import { BehaviorSubject, Subject, takeUntil, firstValueFrom } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { VrmViewerComponent } from 'src/app/shared/components/element/vrm-viewer/vrm-viewer.component';
import { AnimationIconComponent } from 'src/app/shared/components/element/animation-icon/animation-icon.component';
import { AnimationService } from 'src/app/shared/services/animation.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-voice-assistant',
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    VrmViewerComponent,
    AnimationIconComponent,
  ],
  templateUrl: './voice-assistant.component.html',
  styleUrl: './voice-assistant.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-in', style({ opacity: 1 })),
      ]),
    ]),
  ],
})
export class VoiceAssistantComponent implements OnInit, OnDestroy {
  private LIVEKKIT_URL = environment.liveKitUrl;
  private _liveKitService = inject(LivekitService);
  private _ref = inject(ChangeDetectorRef);
  private _destroy$ = new Subject<void>();
  private token: string = '';
  private muteSound: HTMLAudioElement = new Audio('assets/sounds/mute.wav');
  private unmuteSound: HTMLAudioElement = new Audio('assets/sounds/unmute.wav');
  private disconnectSound: HTMLAudioElement = new Audio('assets/sounds/disconnect.wav');
  private readonly SOUND_VOLUME = 0.8;
  private _snackBar = inject(MatSnackBar);
  private _transcriptions = new BehaviorSubject<ChatMessage[]>([]);
  transcriptions$ = this._transcriptions.asObservable();
  isConnected = false;
  isRecording = false;
  isLoading = false;

  showSuggestions = false;

  isThinking = false;

  localAudioTrack?: LocalAudioTrack;
  botAudioTrack?: RemoteAudioTrack;
  private transcriptionTimeout?: any;

  @ViewChild('remoteAudioRef') remoteAudioRef!: ElementRef<HTMLAudioElement>;

  @ViewChild('vrmViewer') vrmViewer!: VrmViewerComponent;

  private _animationService = inject(AnimationService);
  isPlaying = false;
  currentModelUrl = 'assets/models/Ashtra.vrm';
  today: Date = new Date();
  private _route = inject(Router);
  private tapSound: HTMLAudioElement = new Audio('assets/sounds/tap-sound.wav');

  private lipsyncAnimationFrame: any = null;
  private currentMediaStreamSource: MediaStreamAudioSourceNode | null = null;
  private audioInactivityInterval: NodeJS.Timeout | null = null;
  private currentMediaRecorder: MediaRecorder | null = null;

  // Lip sync synchronization settings
  private readonly LIP_SYNC_UPDATE_RATE = 60; // 60fps for smooth lip sync
  private LIP_SYNC_DELAY = 0; // 50ms delay compensation (adjustable for performance)
  private readonly VOLUME_THRESHOLD = 0.05; // Volume threshold for lip sync activation

  private globalAudioContext: AudioContext | null = null;
  private globalAnalyser: AnalyserNode | null = null;
  private lipSyncStarted = false;

  private currentBufferSource: AudioBufferSourceNode | null = null;
  public isPaused = false;

  private audioBuffer: AudioBuffer | null = null;
  private playbackStartTime: number = 0;
  private pausedAt: number = 0;

  // --- Animation State ---
  isAnimationPlaying: boolean = false;
  currentAnimationName: string = '';
  private lastAnimationClickTime: number = 0;
  private readonly ANIMATION_CLICK_DEBOUNCE = 500;

  // --- Auto-Play Animation System ---
  private autoPlayInterval: any = null;
  private readonly AUTO_PLAY_INTERVAL = 15000; // 15 seconds
  private readonly AUTO_PLAY_ANIMATIONS = ['Peace Sign', 'Squat', 'Greeting']; // Removed Dance for better variety

  constructor() {
    this.initializeAudio();
    // this.startAutoPlayAnimation();
  }

  suggestions = [
    { text: 'Remind me', icon: 'assets/images/icons/reminder-icon.svg' },
    { text: 'Swap tokens', icon: 'assets/images/icons/swap-icon.svg' },
    {
      text: 'Trending tokens',
      icon: 'assets/images/icons/trending-tokens-icon.svg',
    },
    { text: 'Summarize emails', icon: 'assets/images/icons/email-icon.svg' },
    { text: 'Ask anything', icon: 'assets/images/icons/search-icon.svg' },
  ];

  // --- Auto-Play Animation System ---
  private startAutoPlayAnimation(): void {
    // Clear any existing interval
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
    }

    // Start auto-play interval for random animations every 10 seconds
    this.autoPlayInterval = setInterval(() => {
      this.playRandomAutoPlayAnimation();
    }, this.AUTO_PLAY_INTERVAL);

    console.log(
      '[Voice Assistant] Auto-play animation system started - random animations every 15 seconds',
    );
  }

  private async playRandomAutoPlayAnimation(): Promise<void> {
    // Only auto-play if the model is talking (audio is playing)
    if (!this.isPlaying || this.isPaused) {
      return;
    }

    // Don't auto-play if user is manually playing an animation
    if (this.isAnimationPlaying) {
      return;
    }

    try {
      // Randomly select from available animations
      const randomIndex = Math.floor(Math.random() * this.AUTO_PLAY_ANIMATIONS.length);
      const animationName = this.AUTO_PLAY_ANIMATIONS[randomIndex];

      console.log(`[Voice Assistant] Auto-playing animation: ${animationName} (while talking)`);

      // Get the animation info
      const animationInfo = this._animationService.getAnimationByName(animationName);
      if (!animationInfo) {
        console.warn(`[Voice Assistant] Auto-play animation not found: ${animationName}`);
        return;
      }

      // Load and play the animation
      const animation = await this._animationService.loadAnimation(animationInfo);
      if (!animation || !this.vrmViewer) {
        return;
      }

      // Set animation state
      this.isAnimationPlaying = true;
      this.currentAnimationName = animationName;
      this._ref.markForCheck();

      // Play the animation
      const duration = await this.vrmViewer.playAnimation(animation, animationInfo.name);

      // Set a timeout to reset the animation state
      const timeoutDuration = Math.max(duration * 1000 + 500, 2000);
      setTimeout(() => {
        // Only reset if this is still the auto-play animation
        if (this.currentAnimationName === animationName) {
          this.resetAnimationState();
        }
      }, timeoutDuration);
    } catch (error) {
      console.warn('[Voice Assistant] Auto-play animation failed:', error);
      this.resetAnimationState();
    }
  }

  private stopAutoPlayAnimation(): void {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
      this.autoPlayInterval = null;
      console.log('[Voice Assistant] Auto-play animation system stopped');
    }
  }

  // CRITICAL FIX: Fix model orientation and animation issues
  fixModelIssues() {
    if (this.vrmViewer) {
      console.log('[Voice Assistant] Fixing VRM model issues...');

      // Fix model orientation (facing backwards issue)
      this.vrmViewer.fixModelOrientation();

      // Check animation status (T-pose issue)
      this.vrmViewer.checkAnimationStatus();

      // Reset camera for proper framing
      this.vrmViewer.resetCamera();

      console.log('[Voice Assistant] VRM model issues fix completed');
    }
  }

  // CRITICAL FIX: Force reload idle animation to fix T-pose
  forceReloadIdleAnimation() {
    if (this.vrmViewer) {
      console.log('[Voice Assistant] Force reloading idle animation...');

      // Access the private method through any type
      const vrmViewer = this.vrmViewer as any;
      if (vrmViewer.loadIdleAnimation) {
        vrmViewer.loadIdleAnimation();
      }

      console.log('[Voice Assistant] Idle animation reload completed');
    }
  }

  resetCamera() {
    if (this.vrmViewer) {
      this.vrmViewer.resetCamera();
    }
  }

  private initializeAudio(): void {
    this.muteSound.volume = this.SOUND_VOLUME;
    this.unmuteSound.volume = this.SOUND_VOLUME;
    this.muteSound.load();
    this.unmuteSound.load();
    this.tapSound.volume = this.SOUND_VOLUME;
    this.tapSound.load();
    this.disconnectSound.volume = this.SOUND_VOLUME;
    this.disconnectSound.load();
  }

  private async playSound(sound: HTMLAudioElement): Promise<void> {
    sound.currentTime = 0;
    await sound.play();
  }

  private async handleBotAudioTrack(botTrack: RemoteAudioTrack): Promise<void> {
    try {
      // Store the bot audio track for reference
      this.botAudioTrack = botTrack;

      // Clean up any existing audio connections
      this.cleanupAudioConnections();

      // Create a MediaStream from the LiveKit audio track
      const mediaStream = new MediaStream([botTrack.mediaStreamTrack]);

      // Use VRM viewer's playFromArrayBuffer for perfect synchronization
      if (this.vrmViewer?.lipSync) {
        console.log('[Voice Assistant] Using VRM viewer for audio playback and lip sync');

        // Capture audio stream and convert to ArrayBuffer
        await this.captureAndPlayAudioStream(mediaStream);

        this.isPlaying = true;
        this.isPaused = false;
        this._ref.markForCheck();

        console.log('[Voice Assistant] VRM viewer audio playback started');
      } else {
        // Fallback to original method if VRM viewer not available
        console.log('[Voice Assistant] VRM viewer not available, using fallback method');

        if (this.globalAudioContext && this.globalAnalyser) {
          // Resume audio context if suspended
          if (this.globalAudioContext.state === 'suspended') {
            await this.globalAudioContext.resume();
          }

          const mediaStreamSource = this.globalAudioContext.createMediaStreamSource(mediaStream);
          mediaStreamSource.connect(this.globalAnalyser);

          // Store the media stream source for cleanup
          this.currentMediaStreamSource = mediaStreamSource;

          console.log('Starting Lip Sync');
          // Start lip sync analysis
          this.setupLipSync();
          this.isPlaying = true;
          this.isPaused = false;

          // Start monitoring for audio inactivity
          this.startAudioInactivityMonitor();

          this._ref.markForCheck();

          console.log('[Voice Assistant] LiveKit audio connected to lip sync system');
        }

        // Attach to the audio element for playback
        const audioElement = this.remoteAudioRef.nativeElement;
        botTrack.attach(audioElement);
      }

      this.isThinking = false;
      this._transcriptions.next([]);
      this._ref.detectChanges();
      this.startMouthMovement();

      // Handle when the audio track ends
      botTrack.on('ended', () => {
        console.log('Ending audio');
        this.isThinking = false;
        this.stopMouthMovement();
        this.isPlaying = false;

        // Disable VRM viewer lip sync
        if (this.vrmViewer?.lipSync) {
          this.vrmViewer.setLipSyncPlaying(false);
          console.log('[Voice Assistant] VRM lip sync disabled - audio track ended');
        }

        this.cleanupAudioConnections();
        this._ref.detectChanges();
      });

      // Monitor audio track state changes
      botTrack.on('muted', () => {
        console.log('Audio track muted by server');
        this.stopMouthMovement();
        this.isPlaying = false;

        if (this.vrmViewer?.lipSync) {
          this.vrmViewer.setLipSyncPlaying(false);
          console.log('[Voice Assistant] VRM lip sync disabled - track muted by server');
        }

        this._ref.detectChanges();
      });

      botTrack.on('unmuted', () => {
        console.log('Audio track unmuted by server');
        this.startMouthMovement();
        this.isPlaying = true;

        if (this.vrmViewer?.lipSync) {
          this.vrmViewer.setLipSyncPlaying(true);
          console.log('[Voice Assistant] VRM lip sync enabled - track unmuted by server');
        }

        this._ref.detectChanges();
      });
    } catch (error) {
      console.error('[Voice Assistant] Error handling bot audio track:', error);
      // Fallback to original implementation
      const audioElement = this.remoteAudioRef.nativeElement;
      botTrack.attach(audioElement);
      this.isThinking = false;
      this._transcriptions.next([]);
      this._ref.detectChanges();
      this.startMouthMovement();
    }
  }

  startMouthMovement(): void {
    // Removed Live2D character mouth movement
  }

  stopMouthMovement(): void {
    // Removed Live2D character mouth movement
  }

  ngOnInit(): void {
    if (!this.globalAudioContext) {
      this.globalAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 48000,
      });
      console.log('[Voice Assistant] Audio context created:', this.globalAudioContext.state);
    }
    if (!this.globalAnalyser && this.globalAudioContext) {
      this.globalAnalyser = this.globalAudioContext.createAnalyser();
      this.globalAnalyser.fftSize = 512;
      this.globalAnalyser.smoothingTimeConstant = 0.1;
      this.globalAnalyser.minDecibels = -90;
      this.globalAnalyser.maxDecibels = -10;
      console.log('[Voice Assistant] Audio analyser created');
    }
    this._liveKitService.transcriptions$
      .pipe(takeUntil(this._destroy$))
      .subscribe((newTranscriptions) => {
        if (newTranscriptions.length > 0) {
          const lastMessage = newTranscriptions[newTranscriptions.length - 1];
          this._transcriptions.next([lastMessage]);

          if (lastMessage.role === 'assistant') {
            this.isThinking = false;
            // When assistant starts speaking, ensure lip sync is active
            if (this.botAudioTrack) {
              this.isPlaying = true;
              this.startMouthMovement();

              // Enable VRM viewer lip sync
              if (this.vrmViewer?.lipSync) {
                this.vrmViewer.setLipSyncPlaying(true);
                console.log('[Voice Assistant] VRM lip sync enabled for assistant speech');
              }

              this._ref.detectChanges();
            }
          }
          this._ref.detectChanges();

          if (this.transcriptionTimeout) {
            clearTimeout(this.transcriptionTimeout);
          }

          this.transcriptionTimeout = setTimeout(() => {
            this._transcriptions.next([]);

            // Always stop lip sync when transcription times out
            this.stopMouthMovement();
            this.isPlaying = false;

            if (lastMessage.role === 'user') {
              this.isThinking = true;
            } else if (lastMessage.role === 'assistant') {
              // When assistant stops speaking, disable lip sync
              if (this.vrmViewer?.lipSync) {
                this.vrmViewer.setLipSyncPlaying(false);
                console.log('[Voice Assistant] VRM lip sync disabled - assistant stopped speaking');
              }
            }

            this._ref.detectChanges();
          }, 2000);
        }
      });
    this.connect();
  }

  async connect(): Promise<void> {
    if (this.isConnected) return;

    this.isLoading = true;
    this._ref.detectChanges();

    const token = await firstValueFrom(this._liveKitService.getToken());
    if (!token) {
      this.isLoading = false;
      this._ref.detectChanges();
      return;
    }

    this.token = token;
    await this._liveKitService.connectToRoom(
      this.LIVEKKIT_URL,
      this.token,
      this.handleBotAudioTrack.bind(this),
    );

    this.isConnected = true;
    await this._liveKitService.startRecording();
    this.isRecording = true;
    this.isLoading = false;
    this._ref.detectChanges();
  }

  async toggleMic() {
    if (!this.isConnected) {
      await this.connect();
      return;
    }

    if (this.isRecording) {
      await this._liveKitService.stopRecording();
      this.isRecording = false;
      await this.playSound(this.muteSound);
      this.stopMouthMovement();
    } else {
      await this._liveKitService.startRecording();
      this.isRecording = true;
      await this.playSound(this.unmuteSound);
      this.startMouthMovement();
    }
    this._ref.detectChanges();
  }

  async disconnect(): Promise<void> {
    await this.playSound(this.disconnectSound);
    this._liveKitService.disconnectRoom();
    this.isConnected = false;
    this.isRecording = false;
    this.isThinking = false;
    this._transcriptions.next([]);
    if (this.transcriptionTimeout) {
      clearTimeout(this.transcriptionTimeout);
    }
    this._ref.detectChanges();
  }

  trackByFn(index: number, item: ChatMessage): string {
    return item.message;
  }

  private showError(message: string): void {
    this._snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar'],
    });
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
    this._transcriptions.complete();
    if (this.transcriptionTimeout) {
      clearTimeout(this.transcriptionTimeout);
    }

    // Clean up audio connections
    this.cleanupAudioConnections();

    // Stop all mouth animations
    this.stopAllMouthAnimation();
  }

  async playWithLipsyncFromBuffer(audioBuffer: ArrayBuffer, startAt: number = 0) {
    console.log(
      '[Voice Assistant] playWithLipsyncFromBuffer called with buffer size:',
      audioBuffer.byteLength,
    );

    // CRITICAL FIX: Use VRM viewer's enhanced lip sync if available
    if (this.vrmViewer && this.vrmViewer.lipSync) {
      console.log('[Voice Assistant] Using VRM viewer enhanced lip sync');

      try {
        // Play through VRM viewer's enhanced lip sync
        await this.vrmViewer.playAudioWithLipSync(audioBuffer);

        // Update state
        this.isPlaying = true;
        this.isPaused = false;

        console.log('[Voice Assistant] VRM viewer lip sync started successfully');
        this._ref.markForCheck();
        return;
      } catch (error) {
        console.error('[Voice Assistant] VRM viewer lip sync failed:', error);
        // Fall back to original implementation
      }
    }

    // Fallback to original implementation if VRM viewer not available
    console.log('[Voice Assistant] Using fallback audio implementation');

    this.stopAllMouthAnimation();
    if (!this.globalAudioContext || !this.globalAnalyser) {
      this.isPlaying = false;
      return;
    }

    if (this.currentBufferSource) {
      try {
        // CRITICAL FIX: Remove the onended callback before stopping to prevent auto-navigation
        this.currentBufferSource.onended = null;
        this.currentBufferSource.stop();
      } catch {}
      this.currentBufferSource = null;
    }

    try {
      // Decode the audio buffer
      this.audioBuffer = await this.globalAudioContext.decodeAudioData(audioBuffer);
    } catch (error) {
      console.error('[Voice Assistant] Failed to decode audio buffer:', error);
      this.isPlaying = false;
      return;
    }

    if (!this.audioBuffer) {
      this.isPlaying = false;
      return;
    }

    const bufferSource = this.globalAudioContext.createBufferSource();
    bufferSource.buffer = this.audioBuffer;
    this.currentBufferSource = bufferSource;
    bufferSource.connect(this.globalAnalyser);
    this.globalAnalyser.connect(this.globalAudioContext.destination);
    await this.globalAudioContext.resume();
    this.setupLipSync();
    this.isPlaying = true;
    this.isPaused = false;
    this.playbackStartTime = this.globalAudioContext.currentTime - startAt;
    bufferSource.start(0, startAt);

    // CRITICAL FIX: Safe onended callback that won't cause page closure
    bufferSource.onended = () => {
      // Only handle natural ending if we're not paused
      if (!this.isPaused) {
        this.isPlaying = false;
        this.currentBufferSource = null;
        this.stopAllMouthAnimation();

        // CRITICAL FIX: Don't call setLipSyncPlaying here as it can cause issues
        if (this.vrmViewer) {
          this.vrmViewer.setLipSyncPlaying(false);
        }
      }
    };
  }

  async playWithLipsync(audioUrl: string, startAt: number = 0) {
    console.log('[Voice Assistant] playWithLipsync called with:', { audioUrl, startAt });

    // CRITICAL FIX: Use VRM viewer's enhanced lip sync if available
    if (this.vrmViewer && this.vrmViewer.lipSync) {
      console.log('[Voice Assistant] Using VRM viewer enhanced lip sync');

      try {
        // Fetch audio and play through VRM viewer
        const response = await fetch(audioUrl);
        if (!response.ok) {
          console.error('[Voice Assistant] Failed to fetch audio:', response.status);
          this.isPlaying = false;
          return;
        }

        const arrayBuffer = await response.arrayBuffer();
        console.log('[Voice Assistant] Audio fetched, size:', arrayBuffer.byteLength);

        // Play through VRM viewer's enhanced lip sync
        await this.vrmViewer.playAudioWithLipSync(arrayBuffer);

        // Update state
        this.isPlaying = true;
        this.isPaused = false;

        console.log('[Voice Assistant] VRM viewer lip sync started successfully');
        this._ref.markForCheck();
        return;
      } catch (error) {
        console.error('[Voice Assistant] VRM viewer lip sync failed:', error);
        // Fall back to original implementation
      }
    }

    // Fallback to original implementation if VRM viewer not available
    console.log('[Voice Assistant] Using fallback audio implementation');

    this.stopAllMouthAnimation();
    if (!audioUrl || !this.globalAudioContext || !this.globalAnalyser) {
      this.isPlaying = false;
      return;
    }

    if (this.currentBufferSource) {
      try {
        // CRITICAL FIX: Remove the onended callback before stopping to prevent auto-navigation
        this.currentBufferSource.onended = null;
        this.currentBufferSource.stop();
      } catch {}
      this.currentBufferSource = null;
    }

    if (!this.audioBuffer) {
      const response = await fetch(audioUrl);
      if (!response.ok) return;
      const arrayBuffer = await response.arrayBuffer();
      this.audioBuffer = await this.globalAudioContext.decodeAudioData(arrayBuffer);
    }

    if (!this.audioBuffer) {
      this.isPlaying = false;
      return;
    }

    const bufferSource = this.globalAudioContext.createBufferSource();
    bufferSource.buffer = this.audioBuffer;
    this.currentBufferSource = bufferSource;
    bufferSource.connect(this.globalAnalyser);
    this.globalAnalyser.connect(this.globalAudioContext.destination);
    await this.globalAudioContext.resume();
    this.setupLipSync();
    this.isPlaying = true;
    this.isPaused = false;
    this.playbackStartTime = this.globalAudioContext.currentTime - startAt;
    bufferSource.start(0, startAt);

    // CRITICAL FIX: Safe onended callback that won't cause page closure
    bufferSource.onended = () => {
      // Only handle natural ending if we're not paused
      if (!this.isPaused) {
        this.isPlaying = false;
        this.currentBufferSource = null;
        this.stopAllMouthAnimation();

        // CRITICAL FIX: Don't call setLipSyncPlaying here as it can cause issues
        if (this.vrmViewer) {
          this.vrmViewer.setLipSyncPlaying(false);
        }
      }

      // CRITICAL FIX: NEVER auto-navigate - this was the root cause of page closure
      // setTimeout(() => {
      //   this.navigateToHomePage();
      // }, 2000);
    };
  }

  play() {
    console.log('[Voice Assistant] Play requested, current state:', {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      pausedAt: this.pausedAt,
      hasVRMViewer: !!this.vrmViewer,
    });

    // Since we're using LiveKit for real-time audio, we don't need URL-based playback
    // The play method is now primarily for VRM viewer lip sync control
    if (!this.vrmViewer) {
      this.isPlaying = false;
      return;
    }

    if (!this.isPlaying) {
      this.isPlaying = true;

      // CRITICAL: Set talking state for VRM viewer lip sync
      if (this.vrmViewer) {
        console.log('[Voice Assistant] Setting VRM viewer talking state to true');
        this.vrmViewer.setLipSyncPlaying(true);
      }

      // For LiveKit integration, we don't need to call playWithLipsync with URLs
      // The lip sync is handled automatically by the handleBotAudioTrack method
      this.pausedAt = 0;
      this.isPaused = false;
    }
  }

  pause() {
    console.log('[Voice Assistant] Pause requested, current state:', {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      hasVRMViewer: !!this.vrmViewer,
    });

    // CRITICAL: Pause VRM viewer lip sync first
    if (this.vrmViewer && this.vrmViewer.isLipSyncPlaying()) {
      console.log('[Voice Assistant] Pausing VRM viewer lip sync');
      this.vrmViewer.pauseAudio();
      this.isPaused = true;
      this.isPlaying = false;
      this._ref.markForCheck();
      return;
    }

    // Fallback to original implementation
    if (this.currentBufferSource && this.isPlaying) {
      try {
        // CRITICAL FIX: Remove the onended callback before stopping to prevent auto-navigation
        this.currentBufferSource.onended = null;

        this.currentBufferSource.stop();
      } catch {}
      this.currentBufferSource = null;

      this.isPaused = true;
      this.isPlaying = false;
      this._ref.markForCheck();
    }
  }

  resume() {
    console.log('[Voice Assistant] Resume requested, current state:', {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      hasVRMViewer: !!this.vrmViewer,
    });

    // CRITICAL: Resume VRM viewer lip sync first
    if (this.vrmViewer && this.isPaused) {
      console.log('[Voice Assistant] Resuming VRM viewer lip sync');
      this.vrmViewer.resumeAudio();
      this.isPlaying = true;
      this.isPaused = false;
      this._ref.markForCheck();
      return;
    }

    // Fallback to original implementation
    if (this.isPaused) {
      this.play();
    }
  }

  stop() {
    console.log('[Voice Assistant] Stop requested, current state:', {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      hasVRMViewer: !!this.vrmViewer,
    });

    // CRITICAL: Stop VRM viewer lip sync first
    if (this.vrmViewer) {
      console.log('[Voice Assistant] Stopping VRM viewer lip sync');
      this.vrmViewer.stopAudio();
    }

    // Stop global audio if playing
    if (this.currentBufferSource && this.isPlaying) {
      try {
        // CRITICAL FIX: Remove the onended callback before stopping to prevent auto-navigation
        this.currentBufferSource.onended = null;
        this.currentBufferSource.stop();
      } catch {}
      this.currentBufferSource = null;
    }

    // Reset state
    this.isPlaying = false;
    this.isPaused = false;
    this.pausedAt = 0;
    this.stopAllMouthAnimation();

    this._ref.markForCheck();
  }

  setupLipSync() {
    console.log('', this.lipSyncStarted);

    if (!this.lipSyncStarted) {
      this.lipSyncStarted = true;
      this.getVolumeWithFrameUpdates();

      // Enhanced lip sync for LiveKit audio streams
      if (this.botAudioTrack && this.vrmViewer?.lipSync) {
        console.log('[Voice Assistant] Enhanced lip sync enabled for LiveKit audio');
      }
    }
  }

  getVolumeWithFrameUpdates() {
    if (!this.isPlaying || !this.globalAnalyser) return;

    // Use a more frequent update rate for better synchronization
    this.lipsyncAnimationFrame = setTimeout(
      () => this.getVolumeWithFrameUpdates(),
      this.LIP_SYNC_UPDATE_RATE,
    );

    const volume = this.calculateVolumeWithLinearNormalize(this.globalAnalyser);

    // Enhanced lip sync for LiveKit audio streams with better timing
    if (this.botAudioTrack && this.vrmViewer?.lipSync && volume > this.VOLUME_THRESHOLD) {
      // Update VRM viewer lip sync state based on audio volume
      this.vrmViewer.setLipSyncPlaying(true);

      // Log volume for debugging (less frequent to avoid spam)
      if (volume > 0.1 && Math.random() < 0.1) {
        // Only log 10% of the time
        console.log(`[Voice Assistant] Lip sync active - Volume: ${volume.toFixed(3)}`);
      }
    } else if (this.vrmViewer?.lipSync && volume <= this.VOLUME_THRESHOLD) {
      // Only disable lip sync if we've had low volume for a few frames
      this.vrmViewer.setLipSyncPlaying(false);
      console.log(`[Voice Assistant] Lip sync inactive - Low volume: ${volume.toFixed(3)}`);
    }
  }

  calculateVolumeWithLinearNormalize(analyser: AnalyserNode): number {
    try {
      const dataBuffer = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(dataBuffer);

      // Use a more responsive volume calculation with less smoothing
      const volumeSum = dataBuffer
        .slice(0, Math.floor(dataBuffer.length * 0.7)) // Focus on lower frequencies for speech
        .map((v) => v ** 1.1) // Less aggressive curve for better responsiveness
        .reduce((acc, cur) => acc + cur, 0);

      const normalizedVolume = Math.min(1, volumeSum / (dataBuffer.length * 0.7) / 80);

      // Apply a small boost to make lip sync more responsive
      return Math.min(1, normalizedVolume * 1.2);
    } catch {
      return 0;
    }
  }

  stopAllMouthAnimation(): void {
    if (this.lipsyncAnimationFrame) {
      cancelAnimationFrame(this.lipsyncAnimationFrame);
      this.lipsyncAnimationFrame = null;
    }
    this.lipSyncStarted = false;
  }

  private cleanupAudioConnections(): void {
    // Clean up media stream source
    if (this.currentMediaStreamSource) {
      try {
        this.currentMediaStreamSource.disconnect();
      } catch {}
      this.currentMediaStreamSource = null;
    }

    // Clean up buffer source
    if (this.currentBufferSource) {
      try {
        this.currentBufferSource.onended = null;
        this.currentBufferSource.stop();
        this.currentBufferSource.disconnect();
      } catch {}
      this.currentBufferSource = null;
    }

    // Clean up audio inactivity monitor
    if (this.audioInactivityInterval) {
      clearInterval(this.audioInactivityInterval);
      this.audioInactivityInterval = null;
    }

    // Clean up media recorder
    if (this.currentMediaRecorder) {
      try {
        this.currentMediaRecorder.stop();
      } catch {}
      this.currentMediaRecorder = null;
    }

    // Reset audio buffer
    this.audioBuffer = null;

    console.log('[Voice Assistant] Audio connections cleaned up');
  }

  async navigateToHomePage() {
    // CRITICAL FIX: Don't call stop() here as it plays disconnect sound
    // Just clean up the audio state without playing sounds
    if (this.currentBufferSource) {
      try {
        this.currentBufferSource.stop();
        this.currentBufferSource.disconnect();
      } catch {}
      this.currentBufferSource = null;
    }
    this.isPlaying = false;
    this.isPaused = false;

    // CRITICAL FIX: Only play the disconnect sound once
    await this.playSound(this.disconnectSound);
    this._route.navigate(['/connection/home']);
  }

  testAudioConnection() {
    if (!this.globalAnalyser) {
      console.log('[Voice Assistant] No audio analyser available');
      return;
    }

    try {
      const dataBuffer = new Uint8Array(this.globalAnalyser.frequencyBinCount);
      this.globalAnalyser.getByteFrequencyData(dataBuffer);

      // Calculate current volume
      const volume = this.calculateVolumeWithLinearNormalize(this.globalAnalyser);
      console.log('[Voice Assistant] Current audio volume:', volume.toFixed(3));

      // Check if we have a bot audio track
      if (this.botAudioTrack) {
        console.log('[Voice Assistant] Bot audio track is active');
      } else {
        console.log('[Voice Assistant] No bot audio track available');
      }

      // Check VRM viewer status
      if (this.vrmViewer?.lipSync) {
        console.log('[Voice Assistant] VRM viewer lip sync is available');
      } else {
        console.log('[Voice Assistant] VRM viewer lip sync not available');
      }
    } catch (error) {
      console.error('[Voice Assistant] Error testing audio connection:', error);
    }
  }

  // Test method to manually trigger lip sync
  testLipSync() {
    console.log('testLipSync', this.vrmViewer?.lipSync);
    if (this.vrmViewer?.lipSync) {
      console.log('[Voice Assistant] Testing VRM lip sync...');
      this.vrmViewer.setLipSyncPlaying(true);

      // Disable after 2 seconds
      setTimeout(() => {
        if (this.vrmViewer?.lipSync) {
          this.vrmViewer.setLipSyncPlaying(false);
          console.log('[Voice Assistant] VRM lip sync test completed');
        }
      }, 2000);
    } else {
      console.log('[Voice Assistant] VRM viewer lip sync not available for testing');
    }
  }

  // Debug method to check current audio state
  debugAudioState() {
    console.log('=== Voice Assistant Audio State Debug ===');
    console.log('Audio Context State:', this.globalAudioContext?.state);
    console.log('Analyser Available:', !!this.globalAnalyser);
    console.log('Bot Audio Track:', !!this.botAudioTrack);
    console.log('VRM Viewer Available:', !!this.vrmViewer);
    console.log('VRM Lip Sync Available:', !!this.vrmViewer?.lipSync);
    console.log('Is Playing:', this.isPlaying);
    console.log('Is Paused:', this.isPaused);
    console.log('Lip Sync Started:', this.lipSyncStarted);
    console.log('Current Media Stream Source:', !!this.currentMediaStreamSource);
    console.log('========================================');
  }

  // Force resume audio context if suspended
  async forceResumeAudioContext() {
    if (this.globalAudioContext && this.globalAudioContext.state === 'suspended') {
      try {
        await this.globalAudioContext.resume();
        console.log('[Voice Assistant] Audio context resumed successfully');
        return true;
      } catch (error) {
        console.error('[Voice Assistant] Failed to resume audio context:', error);
        return false;
      }
    } else {
      console.log('[Voice Assistant] Audio context is already running or not available');
      return false;
    }
  }

  // Stop current audio recording and playback
  stopCurrentAudio() {
    if (this.currentMediaRecorder) {
      try {
        this.currentMediaRecorder.stop();
        console.log('[Voice Assistant] Audio recording stopped manually');
      } catch (error) {
        console.error('[Voice Assistant] Error stopping audio recording:', error);
      }
    }

    if (this.vrmViewer?.lipSync) {
      try {
        this.vrmViewer.stopAudio();
        console.log('[Voice Assistant] VRM viewer audio stopped');
      } catch (error) {
        console.error('[Voice Assistant] Error stopping VRM viewer audio:', error);
      }
    }

    this.isPlaying = false;
    this._ref.detectChanges();
  }

  // Monitor audio inactivity to automatically stop lip sync
  private startAudioInactivityMonitor() {
    let inactivityTimeout: NodeJS.Timeout;

    const resetInactivityTimer = () => {
      if (inactivityTimeout) {
        clearTimeout(inactivityTimeout);
      }

      // Set timeout for 3 seconds of inactivity
      inactivityTimeout = setTimeout(() => {
        if (this.isPlaying && this.vrmViewer?.lipSync) {
          console.log('[Voice Assistant] Audio inactivity detected - stopping lip sync');
          this.vrmViewer.setLipSyncPlaying(false);
          this.isPlaying = false;
          this._ref.detectChanges();
        }
      }, 3000);
    };

    // Reset timer whenever we detect audio activity
    const checkAudioActivity = () => {
      if (this.globalAnalyser && this.isPlaying) {
        const volume = this.calculateVolumeWithLinearNormalize(this.globalAnalyser);
        if (volume > this.VOLUME_THRESHOLD) {
          resetInactivityTimer();
        }
      }
    };

    // Check every 500ms
    const activityInterval = setInterval(checkAudioActivity, 500);

    // Store the interval for cleanup
    this.audioInactivityInterval = activityInterval;

    // Initial timer
    resetInactivityTimer();
  }

  // Monitor audio element for better lip sync synchronization
  private setupAudioElementMonitoring(audioElement: HTMLAudioElement) {
    // Track audio playback state
    let isAudioPlaying = false;
    let lastPlayTime = 0;
    let frameCount = 0;
    let lastFrameTime = Date.now();

    // Monitor play/pause events
    audioElement.addEventListener('play', () => {
      isAudioPlaying = true;
      lastPlayTime = Date.now();
      console.log('[Voice Assistant] Audio element started playing');
    });

    audioElement.addEventListener('pause', () => {
      isAudioPlaying = false;
      console.log('[Voice Assistant] Audio element paused');
    });

    audioElement.addEventListener('ended', () => {
      isAudioPlaying = false;
      console.log('[Voice Assistant] Audio element ended');
    });

    // Monitor time updates for better synchronization
    audioElement.addEventListener('timeupdate', () => {
      if (isAudioPlaying && this.isPlaying) {
        // Use audio element's current time for better sync
        const currentTime = audioElement.currentTime;
        const timeSincePlay = Date.now() - lastPlayTime;

        // Adjust lip sync timing based on audio element state
        if (this.vrmViewer?.lipSync) {
          // Small delay compensation for lip sync
          if (timeSincePlay > this.LIP_SYNC_DELAY) {
            this.vrmViewer.setLipSyncPlaying(true);
          }
        }

        // Monitor frame rate for performance optimization
        frameCount++;
        const currentTime2 = Date.now();
        if (currentTime2 - lastFrameTime >= 1000) {
          // Every second
          const fps = frameCount;
          frameCount = 0;
          lastFrameTime = currentTime2;

          // Adjust sync delay based on performance
          if (fps < 50) {
            // Low FPS
            this.LIP_SYNC_DELAY = Math.min(100, this.LIP_SYNC_DELAY + 10);
            console.log(
              `[Voice Assistant] Low FPS detected (${fps}), increased sync delay to ${this.LIP_SYNC_DELAY}ms`,
            );
          } else if (fps > 55) {
            // High FPS
            this.LIP_SYNC_DELAY = Math.max(20, this.LIP_SYNC_DELAY - 5);
            console.log(
              `[Voice Assistant] High FPS detected (${fps}), decreased sync delay to ${this.LIP_SYNC_DELAY}ms`,
            );
          }
        }
      }
    });

    // Monitor volume changes
    audioElement.addEventListener('volumechange', () => {
      if (audioElement.volume === 0) {
        // Mute lip sync if audio is muted
        if (this.vrmViewer?.lipSync) {
          this.vrmViewer.setLipSyncPlaying(false);
        }
      }
    });
  }

  // Capture LiveKit audio stream and convert to ArrayBuffer for VRM viewer
  private async captureAndPlayAudioStream(mediaStream: MediaStream): Promise<void> {
    try {
      console.log('[Voice Assistant] Starting audio stream capture...');

      // Create a MediaRecorder to capture the audio stream
      const mediaRecorder = new MediaRecorder(mediaStream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000,
      });

      const audioChunks: Blob[] = [];
      let isRecording = false;

      // Set up data available handler
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      // Set up recording start
      mediaRecorder.onstart = () => {
        isRecording = true;
        console.log('[Voice Assistant] Audio recording started');
      };

      // Set up recording stop
      mediaRecorder.onstop = async () => {
        isRecording = false;
        console.log('[Voice Assistant] Audio recording stopped, processing chunks...');

        if (audioChunks.length > 0) {
          try {
            // Combine all audio chunks into a single blob
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            console.log('[Voice Assistant] Audio blob created, size:', audioBlob.size);

            // Convert blob to ArrayBuffer
            const arrayBuffer = await audioBlob.arrayBuffer();
            console.log('[Voice Assistant] ArrayBuffer created, size:', arrayBuffer.byteLength);

            // Play through VRM viewer for perfect synchronization
            if (this.vrmViewer?.lipSync) {
              await this.vrmViewer.playAudioWithLipSync(arrayBuffer);

              console.log('[Voice Assistant] VRM viewer audio playback started successfully');
            }
          } catch (error) {
            console.error('[Voice Assistant] Error processing audio chunks:', error);
          }
        }
      };

      // Start recording
      mediaRecorder.start(1000); // Capture in 1-second chunks

      // Store the recorder for cleanup
      this.currentMediaRecorder = mediaRecorder;

      // Set up a timer to stop recording after a reasonable duration
      setTimeout(() => {
        if (isRecording) {
          mediaRecorder.stop();
        }
      }, 10000); // Stop after 10 seconds

      console.log('[Voice Assistant] Audio stream capture initialized');
    } catch (error) {
      console.error('[Voice Assistant] Error setting up audio stream capture:', error);
      throw error;
    }
  }

  async onAnimationClick(): Promise<void> {
    const now = Date.now();
    if (now - this.lastAnimationClickTime < this.ANIMATION_CLICK_DEBOUNCE) return;
    this.lastAnimationClickTime = now;
    if (this.isAnimationPlaying || !this.vrmViewer) return;

    try {
      this.isAnimationPlaying = true;
      this._ref.markForCheck();
      const { animation, info } = await this._animationService.loadRandomAnimation();
      if (!animation) {
        this.resetAnimationState();
        return;
      }
      this.currentAnimationName = info.name;
      const duration = await this.vrmViewer.playAnimation(animation, info.name);
      const timeoutDuration = Math.max(duration * 1000 + 500, 2000);
      setTimeout(() => {
        this.resetAnimationState();
      }, timeoutDuration);
    } catch {
      this.resetAnimationState();
    }
  }

  private resetAnimationState(): void {
    this.isAnimationPlaying = false;
    this.currentAnimationName = '';
    this._ref.markForCheck();
  }
}
