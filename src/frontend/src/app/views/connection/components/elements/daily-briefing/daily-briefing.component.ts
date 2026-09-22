import {
  ChangeDetectionStrategy,
  Component,
  inject,
  ChangeDetectorRef,
  Input,
  OnInit,
  ViewChild,
  OnDestroy,
} from '@angular/core';
import { AppState } from '@capacitor/app';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { User } from 'src/app/core/interfaces/user';
import { getUser } from 'src/app/views/onboarding/state/user.selector';
import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DailyBriefingService } from 'src/app/views/connection/services/daily-briefing.service';
import { FormatSummaryPipe } from 'src/app/shared/pipes/format-summary.pipe';
import { VrmViewerComponent } from 'src/app/shared/components/element/vrm-viewer/vrm-viewer.component';
import { AnimationService } from 'src/app/shared/services/animation.service';
import { AnimationIconComponent } from 'src/app/shared/components/element/animation-icon/animation-icon.component';

@Component({
  selector: 'app-daily-briefing',
  imports: [
    AsyncPipe,
    DatePipe,
    CommonModule,
    FormatSummaryPipe,
    VrmViewerComponent,
    AnimationIconComponent,
  ],
  templateUrl: './daily-briefing.component.html',
  styleUrl: './daily-briefing.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DailyBriefingComponent implements OnInit, OnDestroy {
  @ViewChild('vrmViewer') vrmViewer!: VrmViewerComponent;

  private _dailyBriefingService = inject(DailyBriefingService);
  private _ref = inject(ChangeDetectorRef);
  private _animationService = inject(AnimationService);
  isPlaying = false;
  currentModelUrl = 'assets/models/Ashtra.vrm';
  isExpanded = false;
  isResearch = false;
  @Input() showOnlyCard = false;
  today: Date = new Date();
  private _store = inject(Store<AppState>);
  private _route = inject(Router);
  user$: Observable<User> = this._store.select(getUser);
  private tapSound: HTMLAudioElement = new Audio('assets/sounds/tap-sound.wav');
  private disconnectSound: HTMLAudioElement = new Audio('assets/sounds/disconnect.wav');
  private readonly SOUND_VOLUME = 1;
  private _activatedRoute = inject(ActivatedRoute);
  audio_url!: string;
  displaySummary!: string;
  summary!: string;
  created_at!: string;
  ticker!: string;
  name!: string;
  private lipsyncAnimationFrame: any = null;

  private globalAudioContext: AudioContext | null = null;
  private globalAnalyser: AnalyserNode | null = null;
  private lipSyncStarted = false;

  private currentBufferSource: AudioBufferSourceNode | null = null;
  public isPaused = false;
  private lastAudioUrl: string | null = null;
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
    this.startAutoPlayAnimation();
  }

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
    
    console.log('[DailyBriefing] Auto-play animation system started - random animations every 15 seconds');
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
      
      console.log(`[DailyBriefing] Auto-playing animation: ${animationName} (while talking)`);
      
      // Get the animation info
      const animationInfo = this._animationService.getAnimationByName(animationName);
      if (!animationInfo) {
        console.warn(`[DailyBriefing] Auto-play animation not found: ${animationName}`);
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
      console.warn('[DailyBriefing] Auto-play animation failed:', error);
      this.resetAnimationState();
    }
  }

  private stopAutoPlayAnimation(): void {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
      this.autoPlayInterval = null;
      console.log('[DailyBriefing] Auto-play animation system stopped');
    }
  }

  // CRITICAL FIX: Fix model orientation and animation issues
  fixModelIssues() {
    if (this.vrmViewer) {
      console.log('[DailyBriefing] Fixing VRM model issues...');
      
      // Fix model orientation (facing backwards issue)
      this.vrmViewer.fixModelOrientation();
      
      // Check animation status (T-pose issue)
      this.vrmViewer.checkAnimationStatus();
      
      // Reset camera for proper framing
      this.vrmViewer.resetCamera();
      
      console.log('[DailyBriefing] VRM model issues fix completed');
    }
  }

  // CRITICAL FIX: Force reload idle animation to fix T-pose
  forceReloadIdleAnimation() {
    if (this.vrmViewer) {
      console.log('[DailyBriefing] Force reloading idle animation...');
      
      // Access the private method through any type
      const vrmViewer = this.vrmViewer as any;
      if (vrmViewer.loadIdleAnimation) {
        vrmViewer.loadIdleAnimation();
      }
      
      console.log('[DailyBriefing] Idle animation reload completed');
    }
  }



  resetCamera() {
    if (this.vrmViewer) {
      this.vrmViewer.resetCamera();
    }
  }

  ngOnInit() {
    if (!this.globalAudioContext) {
      this.globalAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 48000,
      });
    }
    if (!this.globalAnalyser && this.globalAudioContext) {
      this.globalAnalyser = this.globalAudioContext.createAnalyser();
      this.globalAnalyser.fftSize = 512;
      this.globalAnalyser.smoothingTimeConstant = 0.1;
      this.globalAnalyser.minDecibels = -90;
      this.globalAnalyser.maxDecibels = -10;
    }
    this._activatedRoute.queryParams.subscribe((params) => {
      this.name = params['name'] || this.name;
      if (params['audio_url']) {
        this.audio_url = params['audio_url'];
        this.lastAudioUrl = this.audio_url;
      }
      this.created_at = params['created_at'] || this.created_at;
      this.ticker = params['ticker'] || '';
      this.summary = params['summary'] || '';
      this.isResearch = params['isResearch'] === 'true';

      if (this.isResearch) {
        this.displaySummary = this.summary;
        if (this.audio_url) {
          this.isPlaying = true;
          setTimeout(() => {
            this.playWithLipsync(this.audio_url);
          }, 5000);
        }
        this._ref.markForCheck();
        return;
      }

      this._dailyBriefingService.fetchSummary().subscribe((res) => {
        this.displaySummary = res.summary;
        if (!this.showOnlyCard && res.audio_url) {
          this.audio_url = res.audio_url;
          this.lastAudioUrl = this.audio_url;
          this.isPlaying = true;
          setTimeout(() => {
            this.playWithLipsync(res.audio_url);
          }, 5000);
        }
        this._ref.markForCheck();
      });
    });
  }

  private initializeAudio(): void {
    this.tapSound.volume = this.SOUND_VOLUME;
    this.tapSound.load();
    this.disconnectSound.volume = this.SOUND_VOLUME;
    this.disconnectSound.load();
  }

  async playWithLipsync(audioUrl: string, startAt: number = 0) {
    console.log('[Daily Briefing] playWithLipsync called with:', { audioUrl, startAt });
    
    // CRITICAL FIX: Use VRM viewer's enhanced lip sync if available
    if (this.vrmViewer && this.vrmViewer.lipSync) {
      console.log('[Daily Briefing] Using VRM viewer enhanced lip sync');
      
      try {
        // Fetch audio and play through VRM viewer
        const response = await fetch(audioUrl);
        if (!response.ok) {
          console.error('[Daily Briefing] Failed to fetch audio:', response.status);
          this.isPlaying = false;
          return;
        }
        
        const arrayBuffer = await response.arrayBuffer();
        console.log('[Daily Briefing] Audio fetched, size:', arrayBuffer.byteLength);
        
        // Play through VRM viewer's enhanced lip sync
        await this.vrmViewer.playAudioWithLipSync(arrayBuffer);
        
        // Update state
        this.isPlaying = true;
        this.isPaused = false;
        this.lastAudioUrl = audioUrl;
        
        console.log('[Daily Briefing] VRM viewer lip sync started successfully');
        this._ref.markForCheck();
        return;
        
      } catch (error) {
        console.error('[Daily Briefing] VRM viewer lip sync failed:', error);
        // Fall back to original implementation
      }
    }
    
    // Fallback to original implementation if VRM viewer not available
    console.log('[Daily Briefing] Using fallback audio implementation');
    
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
    
    if (!this.audioBuffer || audioUrl !== this.lastAudioUrl) {
      const response = await fetch(audioUrl);
      if (!response.ok) return;
      const arrayBuffer = await response.arrayBuffer();
      this.audioBuffer = await this.globalAudioContext.decodeAudioData(arrayBuffer);
      this.lastAudioUrl = audioUrl;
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
    if (this.showOnlyCard) return;
    
    console.log('[Daily Briefing] Play requested, current state:', { 
      isPlaying: this.isPlaying, 
      isPaused: this.isPaused, 
      pausedAt: this.pausedAt,
      hasVRMViewer: !!this.vrmViewer
    });
    
    const urlToPlay = this.audio_url || this.lastAudioUrl;
    if (!urlToPlay) {
      this.isPlaying = false;
      return;
    }
    
    if (!this.isPlaying) {
      this.isPlaying = true;
      
      // CRITICAL: Set talking state for VRM viewer lip sync
      if (this.vrmViewer) {
        console.log('[Daily Briefing] Setting VRM viewer talking state to true');
        this.vrmViewer.setLipSyncPlaying(true);
      }
      
      if (this.isPaused && this.audioBuffer) {
        this.playWithLipsync(urlToPlay, this.pausedAt);
      } else {
        this.pausedAt = 0;
        this.playWithLipsync(urlToPlay, 0);
      }
      this.isPaused = false;
    }
  }

  pause() {
    if (this.showOnlyCard) return;
    
    console.log('[Daily Briefing] Pause requested, current state:', { 
      isPlaying: this.isPlaying, 
      isPaused: this.isPaused,
      hasVRMViewer: !!this.vrmViewer
    });
    
    // CRITICAL: Pause VRM viewer lip sync first
    if (this.vrmViewer && this.vrmViewer.isLipSyncPlaying()) {
      console.log('[Daily Briefing] Pausing VRM viewer lip sync');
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
    if (this.showOnlyCard) return;
    
    console.log('[Daily Briefing] Resume requested, current state:', { 
      isPlaying: this.isPlaying, 
      isPaused: this.isPaused,
      hasVRMViewer: !!this.vrmViewer
    });
    
    // CRITICAL: Resume VRM viewer lip sync first
    if (this.vrmViewer && this.isPaused) {
      console.log('[Daily Briefing] Resuming VRM viewer lip sync');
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
    if (this.showOnlyCard) return;
    
    console.log('[Daily Briefing] Stop requested, current state:', { 
      isPlaying: this.isPlaying, 
      isPaused: this.isPaused,
      hasVRMViewer: !!this.vrmViewer
    });
    
    // CRITICAL: Stop VRM viewer lip sync first
    if (this.vrmViewer) {
      console.log('[Daily Briefing] Stopping VRM viewer lip sync');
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
    if (!this.lipSyncStarted) {
      this.lipSyncStarted = true;
      this.getVolumeWithFrameUpdates();
    }
  }

  getVolumeWithFrameUpdates() {
    if (!this.isPlaying || !this.globalAnalyser) return;
    this.lipsyncAnimationFrame = requestAnimationFrame(() => this.getVolumeWithFrameUpdates());
    this.calculateVolumeWithLinearNormalize(this.globalAnalyser);
  }

  calculateVolumeWithLinearNormalize(analyser: AnalyserNode): number {
    try {
      const dataBuffer = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(dataBuffer);
      const volumeSum = dataBuffer
        .map((v) => v ** 1.2)
        .map((v) => v * 1.2)
        .reduce((acc, cur) => acc + cur, 0);
      return Math.min(1, volumeSum / dataBuffer.length / 100);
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

  async navigateToDailyBriefing() {
    // CRITICAL FIX: Don't call stop() here as it can cause issues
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
    
    // CRITICAL FIX: Only play the tap sound once
    await this.playSound(this.tapSound);
    this._route.navigate(['/connection/daily-briefing']);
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

  private async playSound(sound: HTMLAudioElement): Promise<void> {
    try {
      sound.currentTime = 0;
      await sound.play();
    } catch {}
  }

  testAudioConnection() {
    if (!this.globalAnalyser) return;
    try {
      const dataBuffer = new Uint8Array(this.globalAnalyser.frequencyBinCount);
      this.globalAnalyser.getByteFrequencyData(dataBuffer);
    } catch {}
  }


  ngOnDestroy(): void {
    // CRITICAL FIX: Proper cleanup to prevent page closure issues
    this.stop();
    this._dailyBriefingService.stopAudio();
    this.stopAllMouthAnimation();
    this.lipSyncStarted = false;
    
    // CRITICAL FIX: Don't call setLipSyncPlaying(false) as it can trigger page closure
    if (this.vrmViewer) {
      this.vrmViewer.stopAudio();
      // Remove the problematic call that causes page closure
      // this.vrmViewer.setLipSyncPlaying(false);
    }
    
    if (this.globalAudioContext) {
      try {
        if (this.currentBufferSource) {
          try {
            (this.currentBufferSource as any).stop();
            this.currentBufferSource.disconnect();
          } catch {}
          this.currentBufferSource = null;
        }
        this.globalAudioContext.close();
        this.globalAudioContext = null;
        this.globalAnalyser = null;
      } catch {}
    }
    this.isPlaying = false;
    this.isPaused = false;
    this.pausedAt = 0;
    this.playbackStartTime = 0;
    this.stopAutoPlayAnimation(); // Stop auto-play on destroy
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
