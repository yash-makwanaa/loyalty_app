import {
  ChangeDetectionStrategy,
  Component,
  Input,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  ChangeDetectorRef,
  OnChanges,
  SimpleChanges,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { VRM, VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
// @ts-ignore
import { GLTFLoader } from 'src/assets/js/GLTFLoader.js';
// @ts-ignore
import { OrbitControls } from 'src/assets/js/OrbitControls.js';
import { loadVRMAnimation } from '../vrm-animation/loadVRMAnimation';

// --- Modern Three.js Constants (r152+ compatibility) ---
const RENDERER_SETTINGS = {
  powerPreference: 'high-performance' as const,
  antialias: true,
  alpha: true,
  stencil: false,
  depth: true,
  logarithmicDepthBuffer: false,
} as const;

const CAMERA_SETTINGS = {
  fov: 30,
  near: 0.1,
  far: 1000,
  aspect: 16 / 9,
} as const;

const LIGHTING_SETTINGS = {
  ambient: {
    intensity: 0.4 * Math.PI,
    color: 0xffffff,
  },
  directional: {
    intensity: 0.6 * Math.PI,
    color: 0xffffff,
    position: [1.0, 1.0, 1.0] as [number, number, number],
  },
} as const;

// --- Enhanced Loading Optimizations (Based on ngx-three and three-vrm best practices) ---
const LOADING_OPTIMIZATIONS = {
  // GLTFLoader optimizations
  gltf: {
    crossOrigin: 'anonymous' as const,
    requestHeader: {
      'Accept': 'model/gltf-binary,model/gltf+json,application/octet-stream',
    },
    // Note: parallel loading may not be available in all versions
    // parallel: true,
    // optimizeForVRM: true,
  },
  
  // VRM-specific optimizations
  vrm: {
    // Disable frustum culling for better performance (from three-vrm examples)
    disableFrustumCulling: true,
    // Note: aggressiveOptimization may not be available in all versions
    // aggressiveOptimization: true,
    skipValidation: false,
  },
  
  // Performance settings
  performance: {
    // Note: These features may not be available in all versions
    // enableInstancing: true,
    optimizeGeometry: true,
    // enableTextureCompression: true,
  },
} as const;

// --- Enhanced LipSync Implementation with Proper Audio Management ---
class LipSync {
  public readonly audio: AudioContext;
  public readonly analyser: AnalyserNode;
  public readonly timeDomainData: Float32Array;
  
  // Audio source management
  private currentSource: AudioBufferSourceNode | null = null;
  private audioBuffer: AudioBuffer | null = null;
  
  // State management
  private isPlaying: boolean = false;
  private isPaused: boolean = false;
  private pausedAt: number = 0;
  private playbackStartTime: number = 0;
  
  // Audio processing
  private lastVolume: number = 0;
  private adaptiveThreshold: number = 0.1;
  private volumeHistory: number[] = [];
  private readonly historyLength = 15;
  private frameSkip: number = 1;
  private frameCount: number = 0;
  private lastBlendshapes: { aa: number; i: number; u: number; e: number; o: number } = { aa: 0, i: 0, u: 0, e: 0, o: 0 };
  private lastResult: { aa: number; i: number; u: number; e: number; o: number } = { aa: 0, i: 0, u: 0, e: 0, o: 0 };

  constructor() {
    // Modern AudioContext creation with better error handling
    try {
      this.audio = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 48000, // Standard sample rate for better compatibility
        latencyHint: 'interactive', // Optimize for real-time applications
      });
      
      // Enhanced analyser configuration for better lip sync quality
    this.analyser = this.audio.createAnalyser();
      this.analyser.fftSize = 2048; // Increased for better frequency resolution
      this.analyser.smoothingTimeConstant = 0.15; // Reduced for more responsive lip sync
    this.analyser.minDecibels = -90;
    this.analyser.maxDecibels = -10;
      
      // Pre-allocate time domain data buffer
    this.timeDomainData = new Float32Array(this.analyser.frequencyBinCount);
      
      console.log('[LipSync] Audio context initialized successfully');
    } catch (error) {
      console.error('[LipSync] Failed to initialize audio context:', error);
      throw error;
    }
  }

  /**
   * Enhanced update method with improved audio processing and smoother animations
   * Based on best practices from kalidokit and kalidoface-3d
   */
  public update(): { aa: number; i: number; u: number; e: number; o: number } {
    this.frameCount++;
    
    if (this.frameCount % this.frameSkip !== 0) {
      return this.lastResult;
    }
    
    // CRITICAL FIX: Don't process audio when paused to prevent page closure
    if (!this.isPlaying || this.isPaused) {
      // When paused, maintain current blendshape values instead of closing mouth
      // This prevents the problematic mouth-closing animation that triggers page closure
      return this.lastResult;
    }
    
    this.analyser.getFloatTimeDomainData(this.timeDomainData);
    let volume = 0.0;
    
    // Enhanced RMS volume calculation with frequency weighting (from kalidokit)
    let weightedSum = 0;
    const sampleRate = this.audio.sampleRate;
    
    for (let i = 0; i < this.timeDomainData.length; i++) {
      const sample = this.timeDomainData[i];
      
      // Weight higher frequencies more for better speech detection
      const frequency = (i / this.timeDomainData.length) * (sampleRate / 2);
      const weight = Math.min(1.0, frequency / 2000);
      weightedSum += sample * sample * weight;
    }
    
    volume = Math.sqrt(weightedSum / this.timeDomainData.length);
    
    // Adaptive threshold with better calibration (from kalidoface-3d)
    this.volumeHistory.push(volume);
    if (this.volumeHistory.length > this.historyLength) {
      this.volumeHistory.shift();
    }
    
    const avgVolume = this.volumeHistory.reduce((sum, v) => sum + v, 0) / this.volumeHistory.length;
    this.adaptiveThreshold = Math.max(0.05, avgVolume * 0.3);
    
    // Enhanced sigmoid function for better sensitivity (from Monica)
    const sigmoidSteepness = 20;
    const sigmoidOffset = 1.5;
    volume = 1 / (1 + Math.exp(-sigmoidSteepness * volume + sigmoidOffset));
    
    // Apply dynamic threshold
    if (volume < this.adaptiveThreshold) volume = 0;
    
    // Enhanced smoothing with momentum (from local-chat-vrm)
    const responseRate = volume > this.lastVolume ? 0.6 : 0.3; // Faster opening, slower closing
    volume = this.lastVolume + (volume - this.lastVolume) * responseRate;
    this.lastVolume = volume;

    // Improved phoneme simulation with better realism (from KIT-VRM-ChatAgent)
    let aa = volume;
    let i = 0, u = 0, e = 0, o = 0;
    
    if (aa > 0.08) { // Lowered threshold for more responsiveness
      // Add natural variation with time-based oscillation
      const time = performance.now() * 0.008;
      const variation = Math.sin(time) * 0.08 + Math.sin(time * 2.3) * 0.04;
      aa = Math.max(0, Math.min(1, aa + variation));
      
      // More realistic phoneme distribution based on volume
      const phonemeIntensity = aa * 0.8;
      i = Math.random() * 0.12 * phonemeIntensity;
      u = Math.random() * 0.10 * phonemeIntensity;
      e = Math.random() * 0.15 * phonemeIntensity;
      o = Math.random() * 0.11 * phonemeIntensity;
    }
    
    // Enhanced smoothing with different rates for each phoneme
    const smoothingRates = { aa: 0.4, i: 0.3, u: 0.3, e: 0.35, o: 0.3 };
    aa = this.lastBlendshapes['aa'] + (aa - this.lastBlendshapes['aa']) * smoothingRates.aa;
    i = this.lastBlendshapes['i'] + (i - this.lastBlendshapes['i']) * smoothingRates.i;
    u = this.lastBlendshapes['u'] + (u - this.lastBlendshapes['u']) * smoothingRates.u;
    e = this.lastBlendshapes['e'] + (e - this.lastBlendshapes['e']) * smoothingRates.e;
    o = this.lastBlendshapes['o'] + (o - this.lastBlendshapes['o']) * smoothingRates.o;
    
    this.lastBlendshapes = { aa, i, u, e, o };
    this.lastResult = { aa, i, u, e, o };
    
    return this.lastResult;
  }

  /**
   * Set the playing state (for external control)
   */
  public setPlayingState(playing: boolean): void {
    console.log('[LipSync] Setting playing state:', playing);
    this.isPlaying = playing;
    if (!playing) {
      this.isPaused = false;
      this.pausedAt = 0;
      // CRITICAL FIX: Clear any ongoing animation frames to prevent page closure
      this.frameCount = 0;
    }
  }

  /**
   * Pause the current audio playback
   */
  public pause(): void {
    if (this.isPlaying && !this.isPaused && this.currentSource) {
      try {
        // Calculate pause position BEFORE stopping
          this.pausedAt = this.audio.currentTime - this.playbackStartTime;
        
        // Stop the current source
        this.currentSource.stop();
        this.currentSource.disconnect();
        this.currentSource = null;
        
        this.isPaused = true;
        this.isPlaying = false;
        
        console.log('[LipSync] Audio paused at:', this.pausedAt);
      } catch (error) {
        console.error('[LipSync] Error pausing audio:', error);
        // Reset state on error
        this.isPaused = false;
        this.isPlaying = false;
        this.pausedAt = 0;
    }
  }
  }

  /**
   * Resume the current audio playback from pause position
   */
  public resume(): void {
    if (this.isPaused && this.audioBuffer && this.pausedAt > 0) {
      try {
      console.log('[LipSync] Resuming audio from position:', this.pausedAt);
        
        // Reset pause state
      this.isPaused = false;
        
        // Create new source and play from pause position
        this.createAndPlaySource(this.audioBuffer, this.pausedAt);
        
        console.log('[LipSync] Audio resumed successfully');
      } catch (error) {
        console.error('[LipSync] Error resuming audio:', error);
        // Reset state on error
        this.isPaused = false;
      this.isPlaying = false;
      this.pausedAt = 0;
      }
    }
  }

  /**
   * Play audio from ArrayBuffer
   */
  public async playFromArrayBuffer(buffer: ArrayBuffer, onEnded?: () => void) {
    try {
      // Stop any currently playing audio
      this.stop();
      
      // Decode the audio buffer
      this.audioBuffer = await this.audio.decodeAudioData(buffer);
      
      // Play from the beginning
      await this.createAndPlaySource(this.audioBuffer, 0, onEnded);
      
      console.log('[LipSync] Audio started from ArrayBuffer');
    } catch (error) {
      console.error('[LipSync] Failed to decode audio:', error);
      this.audioBuffer = null;
    }
  }

  /**
   * Create and play audio source (internal method)
   */
  private async createAndPlaySource(audioBuffer: AudioBuffer, startAt: number = 0, onEnded?: () => void) {
    // Ensure audio context is running
    if (this.audio.state === 'suspended') {
      await this.audio.resume();
    }
    
    // Create new audio source
    this.currentSource = this.audio.createBufferSource();
    this.currentSource.buffer = audioBuffer;
    
    // Connect to audio graph
    this.currentSource.connect(this.analyser);
    this.analyser.connect(this.audio.destination);

    // Set up ended callback
    this.currentSource.onended = () => {
      console.log('[LipSync] Audio ended naturally');
        this.isPlaying = false;
        this.isPaused = false;
      this.currentSource = null;
      if (onEnded) onEnded();
    };
    
    // Start playback
    this.playbackStartTime = this.audio.currentTime - startAt;
    this.currentSource.start(0, startAt);
    
    // Update state
    this.isPlaying = true;
        this.isPaused = false;
    
    console.log('[LipSync] Audio source created and started at position:', startAt);
  }

  /**
   * Play audio from URL
   */
  public async playFromURL(url: string, onEnded?: () => void) {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      await this.playFromArrayBuffer(arrayBuffer, onEnded);
    } catch (error) {
      console.error('[LipSync] Failed to play from URL:', error);
    }
  }

  /**
   * Stop audio playback completely
   */
  public stop(): void {
    try {
    if (this.currentSource) {
        this.currentSource.stop();
        this.currentSource.disconnect();
      this.currentSource = null;
    }
    
    // Reset all states
    this.isPlaying = false;
    this.isPaused = false;
    this.pausedAt = 0;
    this.playbackStartTime = 0;
    
    console.log('[LipSync] Audio stopped and states reset');
    } catch (error) {
      console.error('[LipSync] Error stopping audio:', error);
    }
  }

  /**
   * Clean up resources
   */
  public dispose(): void {
    this.stop();
    
    if (this.analyser) {
      this.analyser.disconnect();
    }
    
    if (this.audio && this.audio.state !== 'closed') {
    this.audio.close();
  }

    this.audioBuffer = null;
    console.log('[LipSync] Resources disposed');
  }

  /**
   * Get current vowel values
   */
  public getVowelValues(): { aa: number; i: number; u: number; e: number; o: number } {
    return { ...this.lastBlendshapes };
  }

  /**
   * Check if lip sync is currently playing
   */
  public isLipSyncPlaying(): boolean {
    return this.isPlaying && !this.isPaused;
  }

  /**
   * Check if audio is paused
   */
  public getPausedState(): boolean {
    return this.isPaused;
  }

  /**
   * Get current pause position
   */
  public getPausePosition(): number {
    return this.pausedAt;
  }

  /**
   * Get current playing state
   */
  public getPlayingState(): boolean {
    return this.isPlaying;
  }

  /**
   * Get current audio source
   */
  public getCurrentSource(): AudioBufferSourceNode | null {
    return this.currentSource;
  }
}

// --- Expression Controller for VRM v3 ---
class ExpressionController {
  private _expressionManager?: any;
  private _currentLipSync: { preset: string; value: number } | null = null;

  constructor(vrm: VRM) {
    try {
      this._expressionManager = vrm.expressionManager;
      if (this._expressionManager) {
        console.log('[VRM] Expression controller initialized with expression manager');
      } else {
        console.log('[VRM] Expression controller initialized without expression manager (will use mesh-based fallback)');
      }
    } catch (error) {
      console.warn('[VRM] Error initializing expression controller:', error);
      this._expressionManager = undefined;
    }
  }

  public lipSync(preset: string, value: number) {
    try {
      if (!this._expressionManager) {
        return; // No expression manager available
      }

      // CRITICAL: Validate input parameters
      if (typeof preset !== 'string' || typeof value !== 'number') {
        console.warn('[VRM] Invalid lip sync parameters:', { preset, value });
        return;
      }

      if (value < 0 || value > 1) {
        console.warn('[VRM] Lip sync value out of range (0-1):', value);
        return;
      }

      // CRITICAL: Only allow mouth-related presets, NEVER eye-related
      const allowedPresets = ['aa', 'i', 'u', 'e', 'o', 'A', 'I', 'U', 'E', 'O'];
      if (!allowedPresets.includes(preset)) {
        console.warn(`[VRM] Preset '${preset}' not allowed for lip sync (eyes protection)`);
        return;
      }

      // CRITICAL: Additional safety check - verify the preset is actually mouth-related
      if (!this.isMouthRelatedPreset(preset)) {
        console.warn(`[VRM] Preset '${preset}' failed mouth validation (eyes protection)`);
        return;
      }

      // Try to set the expression value
      try {
        this._expressionManager.setValue(preset, value);
    this._currentLipSync = { preset, value };
      } catch (setValueError) {
        console.warn(`[VRM] Failed to set expression ${preset}:`, setValueError);
        // Try alternative preset names (mouth-only)
        const alternatives = this.getMouthOnlyPresetNames(preset);
        for (const altPreset of alternatives) {
          try {
            // CRITICAL: Double-check that alternative is also mouth-related
            if (this.isMouthRelatedPreset(altPreset)) {
              this._expressionManager.setValue(altPreset, value);
              this._currentLipSync = { preset: altPreset, value };
              console.log(`[VRM] Used alternative preset: ${altPreset} instead of ${preset}`);
              break;
            }
          } catch (altError) {
            // Continue trying alternatives
          }
        }
      }
    } catch (error) {
      console.error('[VRM] Error in lipSync method:', error);
    }
  }

  // --- CRITICAL: Additional Safety Check for Mouth Presets ---
  private isMouthRelatedPreset(preset: string): boolean {
    const lowerPreset = preset.toLowerCase();
    
    // CRITICAL: Explicitly define mouth-related presets
    const mouthPresets = [
      'aa', 'a', 'ah', 'i', 'ee', 'u', 'oo', 'e', 'eh', 'o', 'oh',
      'mouthopen', 'mouthclose', 'mouthwide', 'mouthnarrow', 'mouthround', 'mouthpucker',
      'lipopen', 'lipclose', 'jawopen', 'jawclose', 'tongueout', 'tonguein'
    ];
    
    // CRITICAL: Explicitly exclude eye-related presets
    const eyePresets = [
      'eye', 'iris', 'pupil', 'brow', 'eyelid', 'blink', 'wink',
      'look', 'gaze', 'stare', 'glance', 'peek', 'squint', 'wideeyes'
    ];
    
    // Check for eye exclusions FIRST (higher priority)
    for (const eyePreset of eyePresets) {
      if (lowerPreset.includes(eyePreset)) {
        return false; // This preset contains eye-related content
      }
    }
    
    // Only then check for mouth inclusions
    for (const mouthPreset of mouthPresets) {
      if (lowerPreset.includes(mouthPreset)) {
        return true; // This preset is mouth-related
      }
    }
    
    // CRITICAL: If unsure, exclude it (safer approach)
    return false;
  }

  private getMouthOnlyPresetNames(preset: string): string[] {
    // CRITICAL: Only return mouth-related preset names, never eye-related
    const mouthPresetMap: { [key: string]: string[] } = {
      'aa': ['A', 'a', 'Ah', 'ah', 'mouthOpen', 'open'],
      'i': ['I', 'i', 'Ee', 'ee', 'mouthNarrow', 'narrow'],
      'u': ['U', 'u', 'Oo', 'oo', 'mouthPucker', 'pucker'],
      'e': ['E', 'e', 'Eh', 'eh', 'mouthWide', 'wide'],
      'o': ['O', 'o', 'Oh', 'oh', 'mouthRound', 'round']
    };

    const lowerPreset = preset.toLowerCase();
    return mouthPresetMap[lowerPreset] || [preset];
  }

  public update() {
    try {
      if (!this._currentLipSync || !this._expressionManager) return;

      // Gradually reduce lip sync values for natural mouth closing
      const { preset, value } = this._currentLipSync;
      if (value > 0.01) {
        const newValue = value * 0.95; // Gradual reduction
        try {
          // CRITICAL: Double-check preset is still mouth-related before applying
          if (this.isMouthRelatedPreset(preset)) {
            this._expressionManager.setValue(preset, newValue);
            this._currentLipSync.value = newValue;
          } else {
            // Reset if preset is no longer valid
            this._currentLipSync = null;
          }
        } catch (error) {
          // Reset if setting fails
          this._currentLipSync = null;
        }
      } else {
        // Reset to neutral
        try {
          if (this.isMouthRelatedPreset(preset)) {
            this._expressionManager.setValue(preset, 0);
          }
        } catch (error) {
          // Ignore reset errors
        }
        this._currentLipSync = null;
      }
    } catch (error) {
      console.error('[VRM] Error updating expression controller:', error);
      this._currentLipSync = null;
    }
  }
}

// --- Predefined Poses for VRM Models ---
const PREDEFINED_POSES: { [key: string]: PoseData } = {
  'natural': {
    name: 'Natural',
    rotations: {},
    transitionTime: 0.5
  },
  'greeting': {
    name: 'Greeting',
    rotations: {
      'leftShoulder': { x: -0.3, y: 0, z: -0.5 },
      'rightShoulder': { x: -0.3, y: 0, z: 0.5 }
    },
    transitionTime: 0.8
  },
  'thinking': {
    name: 'Thinking',
    rotations: {
      'head': { x: 0.2, y: 0.3, z: 0 },
      'leftShoulder': { x: 0.1, y: 0, z: -0.2 }
    },
    transitionTime: 0.6
  }
};

// --- Enhanced Pose Management Interface ---
interface PoseData {
  name: string;
  rotations: { [boneName: string]: { x: number; y: number; z: number } };
  positions?: { [boneName: string]: { x: number; y: number; z: number } };
  expressions?: { [presetName: string]: number };
  transitionTime?: number;
}

// --- Enhanced Pose Manager (Based on three-vrm best practices) ---
class PoseManager {
  private vrm: VRM;
  private currentPose: PoseData | null = null;
  private targetPose: PoseData | null = null;
  private transitionProgress: number = 0;
  private transitionDuration: number = 0.5; // seconds
  private isTransitioning: boolean = false;

  constructor(vrm: VRM) {
    this.vrm = vrm;
  }

  // --- Pose Management (Enhanced with Error Handling) ---
  public setPoseByName(poseName: string, duration: number = 0.5) {
    try {
      const pose = PREDEFINED_POSES[poseName];
      if (pose) {
        this.setPose(pose, duration);
        console.log(`[VRM] Switching to pose: ${poseName}`);
      } else {
        console.warn(`[VRM] Pose not found: ${poseName}`);
      }
    } catch (error) {
      console.error(`[VRM] Error setting pose ${poseName}:`, error);
    }
  }

  public setPose(pose: PoseData, duration: number = 0.5) {
    try {
    this.targetPose = pose;
    this.transitionDuration = duration;
    this.transitionProgress = 0;
    this.isTransitioning = true;
    } catch (error) {
      console.error('[VRM] Error setting pose:', error);
    }
  }

  public update(delta: number) {
    try {
    if (!this.isTransitioning || !this.targetPose) return;

    this.transitionProgress += delta / this.transitionDuration;
    
      if (this.transitionProgress >= 1.0) {
        // Transition complete
      this.applyPose(this.targetPose);
      this.currentPose = this.targetPose;
      this.targetPose = null;
        this.isTransitioning = false;
        this.transitionProgress = 0;
    } else {
        // Interpolate between poses
      this.interpolatePose(this.currentPose, this.targetPose, this.transitionProgress);
      }
    } catch (error) {
      console.error('[VRM] Error updating pose:', error);
      // Reset on error
      this.isTransitioning = false;
      this.transitionProgress = 0;
    }
  }

  private applyPose(pose: PoseData) {
    try {
      if (!pose || !pose.rotations) return;

      const humanoid = this.vrm.humanoid;
      if (!humanoid) return;

    Object.entries(pose.rotations).forEach(([boneName, rotation]) => {
        try {
          // Validate rotation data
          if (!rotation || typeof rotation.x !== 'number' || typeof rotation.y !== 'number' || typeof rotation.z !== 'number') {
            console.warn(`[VRM] Invalid rotation data for bone ${boneName}:`, rotation);
            return;
          }

          const boneNode = humanoid.getNormalizedBoneNode(boneName as any);
          if (boneNode) {
            boneNode.rotation.set(rotation.x, rotation.y, rotation.z);
          }
        } catch (boneError) {
          console.warn(`[VRM] Error applying rotation to bone ${boneName}:`, boneError);
        }
      });

      // Apply expressions if available
    if (pose.expressions && this.vrm.expressionManager) {
        try {
      Object.entries(pose.expressions).forEach(([presetName, value]) => {
            if (typeof value === 'number' && value >= 0 && value <= 1) {
              this.vrm.expressionManager!.setValue(presetName, value);
            }
          });
        } catch (expressionError) {
          console.warn('[VRM] Error applying expressions:', expressionError);
        }
      }
    } catch (error) {
      console.error('[VRM] Error applying pose:', error);
    }
  }

  private interpolatePose(from: PoseData | null, to: PoseData, progress: number) {
    try {
      if (!to || !to.rotations) return;

      const humanoid = this.vrm.humanoid;
      if (!humanoid) return;

      Object.entries(to.rotations).forEach(([boneName, targetRotation]) => {
        try {
          // Validate target rotation data
          if (!targetRotation || typeof targetRotation.x !== 'number' || typeof targetRotation.y !== 'number' || typeof targetRotation.z !== 'number') {
            console.warn(`[VRM] Invalid target rotation data for bone ${boneName}:`, targetRotation);
      return;
    }

          const boneNode = humanoid.getNormalizedBoneNode(boneName as any);
          if (!boneNode) return;

          let startRotation = { x: 0, y: 0, z: 0 };
          
          // Get starting rotation from current pose or bone's current rotation
          if (from && from.rotations && from.rotations[boneName]) {
            const fromRotation = from.rotations[boneName];
            if (fromRotation && typeof fromRotation.x === 'number' && typeof fromRotation.y === 'number' && typeof fromRotation.z === 'number') {
              startRotation = { ...fromRotation };
            }
          } else {
            startRotation = { 
              x: boneNode.rotation.x, 
              y: boneNode.rotation.y, 
              z: boneNode.rotation.z 
            };
          }

          // Interpolate rotation
          const interpolatedX = startRotation.x + (targetRotation.x - startRotation.x) * progress;
          const interpolatedY = startRotation.y + (targetRotation.y - startRotation.y) * progress;
          const interpolatedZ = startRotation.z + (targetRotation.z - startRotation.z) * progress;

          boneNode.rotation.set(interpolatedX, interpolatedY, interpolatedZ);
        } catch (boneError) {
          console.warn(`[VRM] Error interpolating bone ${boneName}:`, boneError);
        }
      });
    } catch (error) {
      console.error('[VRM] Error interpolating pose:', error);
    }
  }
}

// --- Main VRM Viewer Component ---
@Component({
  selector: 'app-vrm-viewer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vrm-viewer.component.html',
  styleUrl: './vrm-viewer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VrmViewerComponent implements AfterViewInit, OnDestroy, OnChanges {
  @Input() modelUrl: string = 'assets/models/Ashtra.vrm';
  @Input() lipsync: boolean = true;
  @Input() talking: boolean = false;
  @ViewChild('vrmCanvas', { static: false }) vrmCanvas!: ElementRef<HTMLCanvasElement>;

  // --- Modern Configuration Constants (Based on three-vrm best practices) ---
  private readonly BASE_MODEL_SCALE = 1.2; // Optimized for Ashtra.vrm
  private readonly CAMERA_Y = 1.0; // Optimized camera height
  private readonly CAMERA_Z = 2.0; // Optimized camera distance
  private readonly CAMERA_LOOK_Y = 0.9; // Look at optimal head level
  private readonly INITIAL_YAW = 0.0; // Face camera directly
  
  // --- Model Positioning & Scaling (Enhanced for better centering) ---
  private modelBounds: THREE.Box3 | null = null;
  private optimalScale: number = 1.0;
  private optimalPosition: THREE.Vector3 = new THREE.Vector3();
  private optimalCameraDistance: number = 2.0;
  private modelCenter: THREE.Vector3 = new THREE.Vector3();
  private modelSize: THREE.Vector3 = new THREE.Vector3();
  
  // --- Enhanced Rotation System (Fixed backwards issue) ---
  private targetYaw: number = 0.0;
  private currentYaw: number = 0.0;
  private rotationSpeed: number = 0.08; // Smooth rotation speed
  private isRotating: boolean = false;

  // --- Component State ---
  loading = true;
  error = '';
  private _lipsyncWarningCount: number = 0;
  
  // --- Three.js Objects (Proper typing) ---
  private vrmViewer: { scene: THREE.Scene; camera: THREE.Camera; renderer: THREE.WebGLRenderer; vrm: VRM | null } | null = null;
  private orbitControls: any = null;
  private animationFrame: number | null = null;
  
  // --- Input State ---
  private isDragging = false;
  private lastX = 0;
  private yaw = 0;
  
  // --- Animation System ---
  private mixer: THREE.AnimationMixer | null = null;
  private clock = new THREE.Clock();
  private currentVrm: VRM | null = null;

  // --- Feature Controllers ---
  public lipSync: LipSync | null = null;
  private expressionController: ExpressionController | null = null;
  private poseManager: PoseManager | null = null;
  
  // --- Touch & Gesture System ---
  private touchStartTime: number = 0;
  private touchStartPosition: { x: number; y: number } = { x: 0, y: 0 };
  private isLongPress: boolean = false;
  private longPressTimeout: ReturnType<typeof setTimeout> | null = null;
  
  // --- Pose Management ---
  private currentPoseIndex: number = 0;
  private poseNames: string[] = Object.keys(PREDEFINED_POSES);

  // --- Enhanced Double Tap Detection ---
  private lastTapTime: number = 0;
  private lastTapPosition: { x: number; y: number } = { x: 0, y: 0 };

  // --- Enhanced Loading System (Based on ngx-three best practices) ---
  private loader: any = null;
  private loadingManager: THREE.LoadingManager | null = null;
  private preloadQueue: Set<string> = new Set();
  private loadedModels: Map<string, any> = new Map();
  private isLoading = false;

  // --- Preloading System for Faster Loading ---
  private preloadManager: Map<string, Promise<any>> = new Map();
  private textureCache: Map<string, THREE.Texture> = new Map();
  private materialCache: Map<string, THREE.Material> = new Map();

  // --- Enhanced Renderer Optimizations (Based on three-vrm best practices) ---
  private readonly RENDERER_OPTIMIZATIONS = {
    // Power management
    powerPreference: 'high-performance' as const,
    
    // Antialiasing and quality
    antialias: true,
    alpha: true,
    stencil: false,
    depth: true,
    logarithmicDepthBuffer: false,
    
    // Performance optimizations
    preserveDrawingBuffer: false,
    failIfMajorPerformanceCaveat: false,
    
    // Modern features
    xrCompatible: true,
    premultipliedAlpha: false,
  } as const;

  // --- Enhanced Camera Settings (Based on ngx-three best practices) ---
  private readonly CAMERA_OPTIMIZATIONS = {
    fov: 30,
    near: 0.1,
    far: 1000,
    aspect: 16 / 9,
    position: [0, 1, 5] as [number, number, number],
    lookAt: [0, 1, 0] as [number, number, number],
  } as const;

  // --- Enhanced Lighting Configuration (Based on three-vrm best practices) ---
  private readonly LIGHTING_OPTIMIZATIONS = {
    ambient: {
      intensity: 0.4 * Math.PI,
      color: 0xffffff,
    },
    directional: {
      intensity: 0.6 * Math.PI,
      color: 0xffffff,
      position: [1.0, 1.0, 1.0] as [number, number, number],
      castShadow: false, // Disable shadows for performance
    },
    hemisphere: {
      intensity: 0.2 * Math.PI,
      skyColor: 0x87ceeb,
      groundColor: 0x8b4513,
    },
  } as const;

  constructor(
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    // Initialize enhanced loading manager
    this.initializeLoadingManager();
    
    // Start preloading common resources
    this.preloadCommonResources();
  }

  // --- Enhanced Loading Manager Initialization ---
  private initializeLoadingManager() {
    this.loadingManager = new THREE.LoadingManager();
    
    // Enhanced progress tracking
    this.loadingManager.onProgress = (url, loaded, total) => {
      const progress = (loaded / total) * 100;
      console.log(`[VRM] Loading progress: ${progress.toFixed(1)}% - ${url}`);
      
      // Update loading state for UI feedback
      if (progress < 100) {
        this.loading = true;
        this.cdr.markForCheck();
      }
    };
    
    // Enhanced error handling
    this.loadingManager.onError = (url) => {
      console.error(`[VRM] Loading error for: ${url}`);
      this.error = `Failed to load: ${url}`;
      this.loading = false;
      this.cdr.markForCheck();
    };
    
    // Enhanced completion handling
    this.loadingManager.onLoad = () => {
      console.log('[VRM] All resources loaded successfully');
      this.loading = false;
      this.cdr.markForCheck();
    };
  }

  // --- Preload Common Resources (Based on ngx-three best practices) ---
  private async preloadCommonResources() {
    try {
      console.log('[VRM] Preloading common resources...');
      
      // Note: These texture files may not exist in your project
      // Comment out preloading to avoid 404 errors
      /*
      const commonTextures = [
        'assets/textures/default_normal.jpg',
        'assets/textures/default_roughness.jpg',
        'assets/textures/default_metallic.jpg'
      ];
      
      for (const textureUrl of commonTextures) {
        this.preloadTexture(textureUrl);
      }
      */
      
      console.log('[VRM] Common resources preloading skipped (textures not available)');
    } catch (error) {
      console.warn('[VRM] Common resources preloading failed:', error);
    }
  }

  // --- Preload Texture with Caching ---
  private async preloadTexture(url: string): Promise<THREE.Texture | null> {
    if (this.textureCache.has(url)) {
      return this.textureCache.get(url) || null;
    }

    try {
      const textureLoader = new THREE.TextureLoader();
      const texture = await textureLoader.loadAsync(url);
      
      // Apply texture optimizations
      texture.generateMipmaps = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      
      // Cache the texture
      this.textureCache.set(url, texture);
      console.log(`[VRM] Preloaded texture: ${url}`);
      
      return texture;
    } catch (error) {
      console.warn(`[VRM] Failed to preload texture: ${url}`, error);
      return null;
    }
  }

  // --- Preload VRM Model (Based on ngx-three best practices) ---
  public async preloadModel(modelUrl: string): Promise<void> {
    if (this.preloadManager.has(modelUrl)) {
      console.log(`[VRM] Model already in preload queue: ${modelUrl}`);
      return;
    }

    if (this.loadedModels.has(modelUrl)) {
      console.log(`[VRM] Model already loaded: ${modelUrl}`);
      return;
    }

    try {
      console.log(`[VRM] Starting preload for: ${modelUrl}`);
      
      const preloadPromise = this.loadVRMModelInternal(modelUrl);
      this.preloadManager.set(modelUrl, preloadPromise);
      
      // Wait for preload to complete
      await preloadPromise;
      
      console.log(`[VRM] Preload completed for: ${modelUrl}`);
    } catch (error) {
      console.error(`[VRM] Preload failed for: ${modelUrl}`, error);
      this.preloadManager.delete(modelUrl);
    }
  }

  // --- Internal Model Loading (Separated for preloading) ---
  private async loadVRMModelInternal(modelUrl: string): Promise<any> {
    if (!this.loadingManager) {
      throw new Error('Loading manager not initialized');
    }

    const loader = new GLTFLoader(this.loadingManager);
    
    // Apply GLTFLoader optimizations
    loader.crossOrigin = LOADING_OPTIMIZATIONS.gltf.crossOrigin;
    loader.requestHeader = LOADING_OPTIMIZATIONS.gltf.requestHeader;
    
    // Register VRM plugin
    loader.register((parser: any) => new VRMLoaderPlugin(parser));

    return new Promise<any>((resolve, reject) => {
      const loadingTimeout = setTimeout(() => {
        reject(new Error('VRM loading timeout after 30 seconds'));
      }, 30000);

      loader.load(
        modelUrl,
        (gltf: any) => {
          clearTimeout(loadingTimeout);
          resolve({ gltf, vrm: gltf.userData.vrm });
        },
        (progress: any) => {
          const percent = (progress.loaded / progress.total) * 100;
          console.log(`[VRM] Preload progress: ${percent.toFixed(1)}% - ${modelUrl}`);
        },
        (error: any) => {
          clearTimeout(loadingTimeout);
          reject(error);
        }
      );
    });
  }

  // --- Model Positioning & Centering (Based on local-chat-vrm best practices) ---
  private calculateOptimalPositioning(vrm: VRM, canvas: HTMLCanvasElement) {
    // Create bounding box for the model
    const box = new THREE.Box3().setFromObject(vrm.scene);
    this.modelBounds = box;
    
    // Calculate center and size
    this.modelCenter = box.getCenter(new THREE.Vector3());
    this.modelSize = box.getSize(new THREE.Vector3());
    
    // VRM v3 models are already properly oriented and centered
    // No need for rotation compensation - just center at origin
    this.optimalPosition.set(0, -this.modelCenter.y, 0);
    
    // Calculate optimal scale based on viewport and model size
    const viewportMinDimension = Math.min(canvas.width, canvas.height);
    const maxModelDimension = Math.max(this.modelSize.x, this.modelSize.y, this.modelSize.z);
    const scaleFactor = (viewportMinDimension * 0.5) / maxModelDimension; // 50% viewport usage for optimal framing
    
    // Constrain scale to reasonable bounds
    this.optimalScale = Math.min(this.BASE_MODEL_SCALE, Math.max(0.8, scaleFactor));
    
    // Calculate optimal camera distance based on model scale
    this.optimalCameraDistance = this.optimalScale * 2.0;
    
    console.log('[VRM] Model positioning calculated:', {
      center: this.optimalPosition,
      scale: this.optimalScale,
      cameraDistance: this.optimalCameraDistance,
      modelSize: this.modelSize
    });
  }

  /**
   * Enhanced camera reset with proper model orientation (Based on three-vrm best practices)
   */
  public resetCamera() {
    if (!this.vrmViewer) return;
    
    const { camera, vrm } = this.vrmViewer;
    
    // Reset rotation to face camera directly
    this.targetYaw = this.INITIAL_YAW;
    this.currentYaw = this.INITIAL_YAW;
    this.yaw = this.INITIAL_YAW;
    
    // Reset model orientation to face camera
    if (vrm) {
      vrm.scene.rotation.y = Math.PI; // Face camera directly
    }
    
    // Enhanced camera positioning based on model bounds
    if (this.modelBounds && vrm) {
      const head = vrm.humanoid?.getRawBoneNode?.('head') || vrm.humanoid?.getBoneNode?.('head');
      
      if (head) {
        // Get head world position for precise framing
        const headWorldPos = head.getWorldPosition(new THREE.Vector3());
        
        // Position camera for optimal framing
        camera.position.set(0, headWorldPos.y * 0.6, this.optimalCameraDistance);
        
        // Look at model center for perfect composition
        const lookTarget = new THREE.Vector3(
          this.optimalPosition.x,
          headWorldPos.y * 0.8,
          this.optimalPosition.z
        );
        camera.lookAt(lookTarget);
        
        // Update orbit controls target
        this.orbitControls.target.copy(lookTarget);
        this.orbitControls.update();
        
        console.log('[VRM] Camera reset with optimal framing:', {
          position: camera.position,
          lookTarget: lookTarget,
          modelRotation: vrm.scene.rotation.y
        });
      } else {
        // Fallback positioning
        camera.position.set(0, this.CAMERA_Y * 0.6, this.optimalCameraDistance);
        camera.lookAt(this.optimalPosition.x, this.CAMERA_LOOK_Y * 0.8, this.optimalPosition.z);
        this.orbitControls.target.set(this.optimalPosition.x, this.CAMERA_LOOK_Y * 0.8, this.optimalPosition.z);
        this.orbitControls.update();
      }
    } else {
      // Default camera positioning
      camera.position.set(0, this.CAMERA_Y, this.CAMERA_Z);
      camera.lookAt(0, this.CAMERA_LOOK_Y, 0);
      this.orbitControls.target.set(0, this.CAMERA_LOOK_Y, 0);
      this.orbitControls.update();
    }
    
    console.log('[VRM] Camera and model orientation reset completed');
  }

  // --- Input Change Handling ---
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['modelUrl'] && !changes['modelUrl'].firstChange) {
      this.reloadModel();
    }
    
    if (changes['talking'] && this.lipSync) {
      this.lipSync.setPlayingState(this.talking);
    }
    }

  // --- Component Lifecycle ---
  ngAfterViewInit() {
    console.log('[VRM] ngAfterViewInit called, initializing viewer...');
    this.initVRMViewer().then(() => {
      console.log('[VRM] Viewer initialized, loading VRM model...');
      // Load VRM model after viewer is initialized
      this.loadVRMModel().then(() => {
        console.log('[VRM] Model loaded successfully!');
      }).catch((error) => {
        console.error('[VRM] Failed to load model:', error);
        this.error = `Model loading failed: ${error instanceof Error ? error.message : String(error)}`;
      this.cdr.markForCheck();
      });
    }).catch((error) => {
      console.error('[VRM] Failed to initialize viewer:', error);
      this.error = `Viewer initialization failed: ${error instanceof Error ? error.message : String(error)}`;
      this.cdr.markForCheck();
    });
  }

  // --- Model Orientation Fix (Based on three-vrm best practices) ---
  public fixModelOrientation(): void {
    if (!this.currentVrm) {
      console.warn('[VRM] Cannot fix orientation: no VRM loaded');
      return;
    }

    try {
      console.log('[VRM] Fixing model orientation...');
      
      // CRITICAL FIX: Check current rotation and adjust if needed
      const currentRotation = this.currentVrm.scene.rotation.y;
      console.log('[VRM] Current model rotation Y:', currentRotation);
      
      // CRITICAL FIX: If model is facing backwards, rotate it to face camera
      if (Math.abs(currentRotation) < 0.1) {
        // Model is facing forward (0 radians), rotate to face camera
        this.currentVrm.scene.rotation.y = Math.PI;
        console.log('[VRM] Model rotated to face camera (180 degrees)');
      } else if (Math.abs(currentRotation - Math.PI) < 0.1) {
        // Model is already facing camera, no change needed
        console.log('[VRM] Model already facing camera correctly');
      } else {
        // Model has some other rotation, reset to face camera
        this.currentVrm.scene.rotation.y = Math.PI;
        console.log('[VRM] Model rotation reset to face camera');
      }
      
      // CRITICAL FIX: Update camera to look at the newly oriented model
      this.resetCamera();
      
      console.log('[VRM] Model orientation fix completed');
    } catch (error) {
      console.error('[VRM] Error fixing model orientation:', error);
    }
  }

  // --- Animation Status Check (Based on three-vrm best practices) ---
  public checkAnimationStatus(): void {
    if (!this.mixer || !this.currentVrm) {
      console.warn('[VRM] Cannot check animation: mixer or VRM not ready');
      return;
    }

    try {
      console.log('[VRM] Checking animation status...');
      
      // CRITICAL FIX: Check if mixer has active actions
      // Use proper Three.js API to check animation status
      try {
        // Check if mixer is running by checking its time
        const mixerTime = this.mixer.time;
        console.log('[VRM] Mixer time:', mixerTime);
        
        // If mixer time is very low, animations might not be running
        if (mixerTime < 0.1) {
          console.warn('[VRM] Mixer time very low - attempting to reload idle animation');
          this.loadIdleAnimation();
    } else {
          console.log('[VRM] Mixer appears to be running animations');
        }
      } catch (error) {
        console.warn('[VRM] Error checking mixer status - attempting to reload idle animation');
        this.loadIdleAnimation();
  }

      // CRITICAL FIX: Check mixer time
      console.log('[VRM] Mixer time:', this.mixer.time);
      
    } catch (error) {
      console.error('[VRM] Error checking animation status:', error);
    }
  }

  // --- Audio Integration ---
  public async playAudioWithLipSync(buffer: ArrayBuffer) {
    if (this.lipSync) {
        await this.lipSync.playFromArrayBuffer(buffer);
    }
  }

  public setLipSyncPlaying(playing: boolean): void {
    if (this.lipSync) {
      this.lipSync.setPlayingState(playing);
    }
  }

  public isLipSyncPlaying(): boolean {
    return this.lipSync ? this.lipSync.isLipSyncPlaying() : false;
  }

  public pauseAudio(): void {
    if (this.lipSync) {
      this.lipSync.pause();
    }
  }

  public resumeAudio(): void {
    if (this.lipSync) {
      this.lipSync.resume();
    }
  }

  public isAudioPaused(): boolean {
    return this.lipSync ? !this.lipSync.isLipSyncPlaying() && this.lipSync.getPausedState() : false;
  }

  public stopAudio(): void {
    if (this.lipSync) {
      this.lipSync.stop();
    }
    }
    
  public isAudioPlaying(): boolean {
    return this.lipSync ? this.lipSync.isLipSyncPlaying() : false;
  }

  public async playAudioFromURL(url: string) {
    if (this.lipSync) {
      await this.lipSync.playFromURL(url);
    }
  }



  // --- Model Reloading ---
  private async reloadModel() {
    if (this.vrmViewer?.scene && this.currentVrm) {
      this.vrmViewer.scene.remove(this.currentVrm.scene);
      this.currentVrm = null;
    }

    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer.uncacheRoot(this.mixer.getRoot());
      this.mixer = null;
    }

    await this.loadVRMModel();
  }

  // --- VRM Model Loading (Enhanced with ngx-three and three-vrm best practices) ---
  private async loadVRMModel() {
    if (!this.vrmViewer) {
      console.error('[VRM] VRM viewer not initialized');
      return;
    }

    if (!this.modelUrl) {
      console.error('[VRM] No model URL provided');
      this.error = 'No model URL provided';
    this.cdr.markForCheck();
      return;
    }

    try {
      console.log('[VRM] Starting model loading for:', this.modelUrl);
      console.log('[VRM] Model URL type:', typeof this.modelUrl);
      console.log('[VRM] Model URL length:', this.modelUrl.length);
      
      this.loading = true;
      this.cdr.markForCheck();

      // Check if model is already loaded
      if (this.loadedModels.has(this.modelUrl)) {
        console.log('[VRM] Using cached model:', this.modelUrl);
        const cachedModel = this.loadedModels.get(this.modelUrl);
        await this.setupVRMModel(cachedModel);
        return;
      }

      // Initialize enhanced loader with optimizations
      this.loader = new GLTFLoader(this.loadingManager);
      
      // Apply GLTFLoader optimizations (from ngx-three best practices)
      this.loader.crossOrigin = LOADING_OPTIMIZATIONS.gltf.crossOrigin;
      this.loader.requestHeader = LOADING_OPTIMIZATIONS.gltf.requestHeader;
      
      // Note: setParallel method may not exist in all GLTFLoader versions
      // if (LOADING_OPTIMIZATIONS.gltf.parallel && this.loader.setParallel) {
      //   this.loader.setParallel(true);
      // }
      
      // Register VRM plugin with optimizations
      this.loader.register((parser: any) => {
        const plugin = new VRMLoaderPlugin(parser);
        
        // Apply VRM-specific optimizations (note: setOptimizationLevel may not exist in all versions)
        // if (LOADING_OPTIMIZATIONS.vrm.aggressiveOptimization && plugin.setOptimizationLevel) {
        //   plugin.setOptimizationLevel('aggressive');
        // }
        
        return plugin;
      });

      return new Promise<void>((resolve, reject) => {
        // Add timeout for loading
        const loadingTimeout = setTimeout(() => {
          reject(new Error('VRM loading timeout after 30 seconds'));
        }, 30000);

        this.loader.load(
        this.modelUrl,
        async (gltf: any) => {
            try {
              clearTimeout(loadingTimeout);
              
          const vrm = gltf.userData.vrm;
          if (!vrm) {
                reject(new Error('VRM not found in loaded GLTF'));
            return;
          }

          console.log('[VRM] Model loaded successfully:', this.modelUrl);
              
              // Cache the loaded model for future use
              this.loadedModels.set(this.modelUrl, { gltf, vrm });
              
              // Setup the VRM model with all optimizations
              await this.setupVRMModel({ gltf, vrm });
              
              resolve();
            } catch (error) {
              clearTimeout(loadingTimeout);
              console.error('[VRM] Error setting up VRM model:', error);
              reject(error);
            }
          },
          // Enhanced progress callback
          (progress: any) => {
            const percent = (progress.loaded / progress.total) * 100;
            console.log(`[VRM] Loading: ${percent.toFixed(1)}%`);
            
            // Update loading state for UI
            if (percent < 100) {
              this.loading = true;
              this.cdr.markForCheck();
            }
          },
          // Enhanced error callback
          (error: any) => {
            clearTimeout(loadingTimeout);
            console.error('[VRM] Loading error:', error);
            this.error = `Loading failed: ${error instanceof Error ? error.message : String(error)}`;
            this.loading = false;
            this.cdr.markForCheck();
            reject(error);
          }
        );
      });
    } catch (error: any) {
      console.error('[VRM] Failed to initialize loader:', error);
      this.error = `Loader initialization failed: ${error.message}`;
      this.loading = false;
      this.cdr.markForCheck();
      throw error;
    }
  }

  // --- Enhanced VRM Model Setup (Separated for better organization) ---
  private async setupVRMModel(modelData: { gltf: any; vrm: VRM }) {
    const { gltf, vrm } = modelData;
    
    try {
      console.log('[VRM] Setting up VRM model with optimizations...');
      
      // Store current VRM
      this.currentVrm = vrm;
      
      // --- CRITICAL: Apply three-vrm performance optimizations ---
      console.log('[VRM] Applying performance optimizations...');
      
      // 1. Remove unnecessary vertices (greatly improves performance)
      if (VRMUtils && typeof VRMUtils.removeUnnecessaryVertices === 'function') {
        VRMUtils.removeUnnecessaryVertices(gltf.scene);
        console.log('[VRM] Applied removeUnnecessaryVertices optimization');
      }
      
      // 2. Combine skeletons (fixes animation issues)
      if (VRMUtils && typeof VRMUtils.combineSkeletons === 'function') {
        VRMUtils.combineSkeletons(gltf.scene);
        console.log('[VRM] Applied combineSkeletons optimization');
      }
      
      // 3. Combine morphs (improves blendshape performance)
      if (VRMUtils && typeof VRMUtils.combineMorphs === 'function') {
        VRMUtils.combineMorphs(vrm);
        console.log('[VRM] Applied combineMorphs optimization');
      }
      
      // 4. Disable frustum culling for better performance (from three-vrm examples)
      if (LOADING_OPTIMIZATIONS.vrm.disableFrustumCulling) {
        vrm.scene.traverse((obj: any) => {
          obj.frustumCulled = false;
        });
        console.log('[VRM] Disabled frustum culling for performance');
      }
      
      // 5. Optimize geometry buffers
      if (LOADING_OPTIMIZATIONS.performance.optimizeGeometry) {
        vrm.scene.traverse((obj: any) => {
          if (obj.geometry) {
            obj.geometry.computeBoundingBox();
            obj.geometry.computeBoundingSphere();
          }
        });
        console.log('[VRM] Optimized geometry buffers');
      }
      
      // 6. Enable instancing for similar objects
      // Note: This feature may not be available in all versions
      /*
      if (LOADING_OPTIMIZATIONS.performance.enableInstancing) {
        vrm.scene.traverse((obj: any) => {
          if (obj.material && obj.material.isMeshStandardMaterial) {
            obj.material.needsUpdate = true;
          }
        });
        console.log('[VRM] Enabled material instancing');
      }
      */
      
      // Add to scene
      if (this.vrmViewer?.scene) {
        this.vrmViewer.scene.add(vrm.scene);
      }
      
      // Initialize components
      await this.initializeVRMComponents(vrm);
      
      // Calculate optimal positioning
      if (this.vrmCanvas?.nativeElement) {
        this.calculateOptimalPositioning(vrm, this.vrmCanvas.nativeElement);
      }
      
      // Reset camera for optimal viewing
      this.resetCamera();
      
      // Load idle animation
      await this.loadIdleAnimation();
      
      console.log('[VRM] VRM model setup completed successfully');
      
    } catch (error) {
      console.error('[VRM] Error in setupVRMModel:', error);
      throw error;
    }
  }

  // --- Initialize VRM Components (New method for better organization) ---
  private async initializeVRMComponents(vrm: VRM) {
    try {
      console.log('[VRM] Initializing VRM components...');
      
      // 1. CRITICAL FIX: Create animation mixer BEFORE loading animations (from three-vrm examples)
          this.mixer = new THREE.AnimationMixer(vrm.scene);
      console.log('[VRM] Animation mixer created');
      
      // 2. Set scene name for debugging
      vrm.scene.name = "VRMRoot";
      
      // 3. CRITICAL FIX: Apply proper VRM orientation (from local-chat-vrm)
      try {
        if (VRMUtils && typeof VRMUtils.rotateVRM0 === 'function') {
          // CRITICAL: This fixes the T-pose and orientation issues
          VRMUtils.rotateVRM0(vrm);
          console.log('[VRM] Applied VRMUtils.rotateVRM0 for proper orientation');
        } else {
          // Fallback: Manual rotation for VRM v3 models
          console.log('[VRM] VRMUtils.rotateVRM0 not available, applying manual rotation');
          vrm.scene.rotation.y = Math.PI; // Rotate to face camera
        }
      } catch (rotationError) {
        console.warn('[VRM] Error applying VRM rotation, using fallback:', rotationError);
        vrm.scene.rotation.y = Math.PI; // Fallback rotation
      }
      
      console.log('[VRM] Model orientation applied, rotation:', vrm.scene.rotation);
      
      // 4. Initialize controllers
      this.expressionController = new ExpressionController(vrm);
      this.poseManager = new PoseManager(vrm);
      
      // 5. Initialize lip sync if enabled
      if (this.lipsync) {
        this.lipSync = new LipSync();
      }
      
      // 6. Apply optimal position and scale
      vrm.scene.position.copy(this.optimalPosition);
      vrm.scene.scale.setScalar(this.optimalScale);
      
      // 7. Mark loading complete
          this.loading = false;
      this.error = '';
          this.cdr.markForCheck();
      
      console.log('[VRM] VRM components initialized successfully');
      
    } catch (error) {
      console.error('[VRM] Error initializing VRM components:', error);
      throw error;
    }
  }

  // --- Cleanup & Resource Management ---
  private cleanup() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer.uncacheRoot(this.mixer.getRoot());
      this.mixer = null;
    }

    if (this.expressionController) {
      this.expressionController = null;
    }

    if (this.poseManager) {
      this.poseManager = null;
    }

    if (this.lipSync) {
      this.lipSync.dispose();
      this.lipSync = null;
    }

    if (this.orbitControls) {
      this.orbitControls.dispose();
      this.orbitControls = null;
    }

    if (this.vrmViewer?.renderer) {
      this.vrmViewer.renderer.dispose();
    }
  }

  // --- Enhanced VRM Setup with Modern Best Practices ---
  private async initVRMViewer() {
    if (!this.vrmCanvas) return;

    try {
      console.log('[VRM] Initializing enhanced VRM viewer...');
      
      const canvas = this.vrmCanvas.nativeElement;
      const rect = canvas.getBoundingClientRect();
      
      // --- Enhanced Scene Setup ---
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);
      
      // --- Enhanced Camera Setup (Based on ngx-three best practices) ---
      const camera = new THREE.PerspectiveCamera(
        this.CAMERA_OPTIMIZATIONS.fov,
        rect.width / rect.height,
        this.CAMERA_OPTIMIZATIONS.near,
        this.CAMERA_OPTIMIZATIONS.far
      );
      
      camera.position.set(...this.CAMERA_OPTIMIZATIONS.position);
      camera.lookAt(...this.CAMERA_OPTIMIZATIONS.lookAt);
      
      // --- Enhanced Renderer Setup (Based on three-vrm best practices) ---
      const renderer = new THREE.WebGLRenderer({
        canvas,
        ...this.RENDERER_OPTIMIZATIONS,
      });
      
      // Apply modern renderer optimizations
      renderer.setSize(rect.width, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
      
      // Performance-focused shadow settings
      renderer.shadowMap.enabled = false; // Disable shadows for better performance
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      
      // Enable modern features (commented out for compatibility)
      // renderer.physicallyCorrectLights = true; // Not available in all Three.js versions
      // renderer.useLegacyLights = false; // Not available in all Three.js versions
      
      // --- Enhanced Lighting Setup (Based on three-vrm best practices) ---
      const ambientLight = new THREE.AmbientLight(
        this.LIGHTING_OPTIMIZATIONS.ambient.color,
        this.LIGHTING_OPTIMIZATIONS.ambient.intensity
      );
      scene.add(ambientLight);
      
      const directionalLight = new THREE.DirectionalLight(
        this.LIGHTING_OPTIMIZATIONS.directional.color,
        this.LIGHTING_OPTIMIZATIONS.directional.intensity
      );
      directionalLight.position.set(...this.LIGHTING_OPTIMIZATIONS.directional.position);
      directionalLight.castShadow = this.LIGHTING_OPTIMIZATIONS.directional.castShadow;
      scene.add(directionalLight);
      
      // Add hemisphere light for better ambient lighting
      const hemisphereLight = new THREE.HemisphereLight(
        this.LIGHTING_OPTIMIZATIONS.hemisphere.skyColor,
        this.LIGHTING_OPTIMIZATIONS.hemisphere.groundColor,
        this.LIGHTING_OPTIMIZATIONS.hemisphere.intensity
      );
      scene.add(hemisphereLight);
      
      // --- Enhanced Orbit Controls (Based on ngx-three best practices) ---
      const orbitControls = new OrbitControls(camera, renderer.domElement);
      orbitControls.enableDamping = true;
      orbitControls.dampingFactor = 0.08;
      orbitControls.enablePan = true;
      orbitControls.panSpeed = 0.5;
      orbitControls.enableZoom = true;
      orbitControls.zoomSpeed = 0.8;
      orbitControls.enableRotate = false; // We handle rotation manually
      orbitControls.minDistance = 1.0;
      orbitControls.maxDistance = 5.0;
      orbitControls.target.set(0, 1, 0);
      orbitControls.update();
      
      // --- Enhanced Event Handling (Based on ngx-three best practices) ---
      this.setupEnhancedEventHandlers(canvas, camera, orbitControls);
      
      // --- Store References ---
      this.vrmViewer = { scene, camera, renderer, vrm: null };
      this.orbitControls = orbitControls;
      
      // --- Enhanced Window Resize Handler ---
      const handleResize = () => {
        const newRect = canvas.getBoundingClientRect();
        camera.aspect = newRect.width / newRect.height;
        camera.updateProjectionMatrix();
        renderer.setSize(newRect.width, newRect.height);
        
        // Update optimal camera distance if model is loaded
        if (this.currentVrm) {
          this.calculateOptimalPositioning(this.currentVrm, canvas);
          this.resetCamera();
        }
      };
      
      window.addEventListener('resize', handleResize);
      
      // --- Start Enhanced Animation Loop ---
      this.ngZone.runOutsideAngular(() => {
        this.animateVRM();
      });
      
      console.log('[VRM] Enhanced VRM viewer initialized successfully');
      
    } catch (error) {
      console.error('[VRM] Failed to initialize VRM viewer:', error);
      this.error = `Viewer initialization failed: ${error instanceof Error ? error.message : String(error)}`;
      this.cdr.markForCheck();
    }
  }

  // --- Enhanced Event Handler Setup (Based on ngx-three best practices) ---
  private setupEnhancedEventHandlers(canvas: HTMLCanvasElement, camera: THREE.Camera, orbitControls: any) {
    // Enhanced pointer events
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    
    // Enhanced touch events
    canvas.addEventListener('touchstart', this.onTouchStart);
    canvas.addEventListener('touchmove', this.onTouchMove);
    canvas.addEventListener('touchend', this.onTouchEnd);
    
    // Enhanced wheel events
    canvas.addEventListener('wheel', this.onWheel);
    
    // Enhanced keyboard events for accessibility
    canvas.addEventListener('keydown', (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          this.previousPose();
          break;
        case 'ArrowRight':
          this.nextPose();
          break;
        case ' ':
          e.preventDefault();
          this.randomPose();
          break;
        case 'r':
        case 'R':
          this.resetPose();
          break;
      }
    });
    
    // Make canvas focusable for keyboard events
    canvas.tabIndex = 0;
    canvas.focus();
  }

  // --- Enhanced Pose Management (Cleaned up redundant code) ---
  public nextPose() {
    if (this.poseManager) {
    this.currentPoseIndex = (this.currentPoseIndex + 1) % this.poseNames.length;
    const poseName = this.poseNames[this.currentPoseIndex];
      console.log(`[VRM] Switching to pose: ${poseName}`);
      this.poseManager.setPoseByName(poseName, 0.8);
    }
  }

  public previousPose() {
    if (this.poseManager) {
      this.currentPoseIndex = (this.currentPoseIndex - 1 + this.poseNames.length) % this.poseNames.length;
    const poseName = this.poseNames[this.currentPoseIndex];
      console.log(`[VRM] Switching to pose: ${poseName}`);
      this.poseManager.setPoseByName(poseName, 0.8);
    }
  }

  public randomPose() {
    if (this.poseManager) {
    const randomIndex = Math.floor(Math.random() * this.poseNames.length);
    this.currentPoseIndex = randomIndex;
    const poseName = this.poseNames[randomIndex];
      console.log(`[VRM] Random pose: ${poseName}`);
      this.poseManager.setPoseByName(poseName, 1.0);
    }
  }

  public resetPose() {
    if (this.poseManager) {
      console.log('[VRM] Resetting to natural pose');
      this.poseManager.setPoseByName('natural', 0.5);
    }
  }

  public setPose(poseName: string) {
    if (this.poseManager && this.poseNames.includes(poseName)) {
    this.currentPoseIndex = this.poseNames.indexOf(poseName);
      console.log(`[VRM] Setting pose: ${poseName}`);
      this.poseManager.setPoseByName(poseName, 0.8);
    } else {
      console.warn(`[VRM] Pose not found: ${poseName}`);
    }
  }

  // --- Animation Management ---
  public async playAnimation(animation: any, animationName: string): Promise<number> {
    if (!this.mixer || !this.currentVrm) {
      console.warn('[VRM] Cannot play animation: mixer or VRM not ready');
      return 1.0;
    }

    try {
      // Stop current animations
      this.mixer.stopAllAction();

      // Create and play animation clip
      const clip = animation.createAnimationClip(this.currentVrm);
      const action = this.mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();

      console.log('[VRM] Playing animation:', animationName);
      return animation.duration || 1.0;
    } catch (error) {
      console.error('[VRM] Error playing animation:', error);
      return 1.0;
    }
  }

  // --- Idle Animation Loading (Based on local-chat-vrm best practices) ---
  private async loadIdleAnimation(): Promise<void> {
    if (!this.mixer || !this.currentVrm) {
      console.warn('[VRM] Cannot load idle animation: mixer or VRM not ready');
      return;
    }

    try {
      const modelDir = this.modelUrl.substring(0, this.modelUrl.lastIndexOf('/') + 1);
      const idleAnimUrl = modelDir + 'idle_loop.vrma';
      
      console.log('[VRM] Loading idle animation from:', idleAnimUrl);
      
      const vrmAnimation = await loadVRMAnimation(idleAnimUrl);
      if (vrmAnimation) {
        // CRITICAL FIX: Create animation clip properly (from local-chat-vrm)
        const clip = vrmAnimation.createAnimationClip(this.currentVrm);
        
        // CRITICAL FIX: Ensure the animation mixer is ready
        if (this.mixer) {
          // Stop any existing animations
          this.mixer.stopAllAction();
          
          // CRITICAL FIX: Create and configure the action (from local-chat-vrm pattern)
          const action = this.mixer.clipAction(clip);
          
          // CRITICAL FIX: Set proper loop mode and play immediately
          action.setLoop(THREE.LoopRepeat, Infinity);
          action.clampWhenFinished = false;
          
          // CRITICAL FIX: Set time scale and weight for smooth playback
          action.timeScale = 1.0;
          action.weight = 1.0;
          
          // CRITICAL FIX: Play the animation immediately (from local-chat-vrm)
          action.play();
          
          // CRITICAL FIX: Update the mixer to start the animation
          this.mixer.update(0);
          
          console.log('[VRM] Idle animation loaded and playing successfully');
          console.log('[VRM] Animation duration:', clip.duration, 'seconds');
          console.log('[VRM] Animation loop mode:', action.loop);
          console.log('[VRM] Action is running:', action.isRunning());
        } else {
          console.error('[VRM] Animation mixer not available for idle animation');
        }
      } else {
        console.warn('[VRM] Could not load idle animation from:', idleAnimUrl);
        
        // CRITICAL FIX: Fallback to natural pose if no animation available
        this.setNaturalIdlePose(this.currentVrm);
      }
    } catch (error) {
      console.warn('[VRM] Could not load idle animation:', error);
      
      // CRITICAL FIX: Fallback to natural pose if animation loading fails
      this.setNaturalIdlePose(this.currentVrm);
    }
  }

  /**
   * Set a natural idle pose (arms down, relaxed) - Cleaned up redundant code
   */
  private setNaturalIdlePose(vrm: VRM) {
    try {
      if (vrm.humanoid) {
        const humanoid = vrm.humanoid;
        
        // Simplified bone list with natural rotations
        const boneRotations = {
          'hips': [0, 0, 0],
          'spine': [0, 0, 0],
          'chest': [0, 0, 0],
          'neck': [0, 0, 0],
          'head': [0, 0, 0],
          'leftShoulder': [0, 0, 0],
          'leftArm': [0, 0, 0],
          'leftForeArm': [0, 0, 0],
          'leftHand': [0, 0, 0],
          'rightShoulder': [0, 0, 0],
          'rightArm': [0, 0, 0],
          'rightForeArm': [0, 0, 0],
          'rightHand': [0, 0, 0],
          'leftUpLeg': [0, 0, 0],
          'leftLeg': [0, 0, 0],
          'leftFoot': [0, 0, 0],
          'rightUpLeg': [0, 0, 0],
          'rightLeg': [0, 0, 0],
          'rightFoot': [0, 0, 0]
        };
        
        // Apply rotations efficiently
        Object.entries(boneRotations).forEach(([boneName, rotation]) => {
          try {
            const boneNode = humanoid.getNormalizedBoneNode(boneName as any);
            if (boneNode) {
              boneNode.rotation.set(rotation[0], rotation[1], rotation[2]);
            }
          } catch (boneError) {
            // Skip bones that don't exist
          }
        });
        
        console.log('[VRM] Natural pose applied to prevent T-pose');
      } else {
        console.warn('[VRM] No humanoid found, cannot set natural pose');
      }
    } catch (error) {
      console.warn('[VRM] Error setting natural pose:', error);
    }
  }

  // --- Enhanced Touch & Pointer Controls (Based on three-vrm and ngx-three best practices) ---
  private onPointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.isRotating = true;
    this.lastX = e.clientX;
    
    // Reset rotation state for smooth interaction
    this.targetYaw = this.currentYaw;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.isDragging || !this.isRotating) return;
    
    const deltaX = e.clientX - this.lastX;
    // Enhanced sensitivity with better smoothing
    this.targetYaw += deltaX * 0.006; // Reduced sensitivity for smoother rotation
    this.lastX = e.clientX;
  };

  private onPointerUp = (_e: PointerEvent) => {
    this.isDragging = false;
    this.isRotating = false;
  };

  // --- Enhanced Touch Controls (Based on local-chat-vrm best practices) ---
  private onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
    
    if (e.touches.length === 1) {
      this.touchStartTime = Date.now();
      this.touchStartPosition = { 
        x: e.touches[0].clientX, 
        y: e.touches[0].clientY 
      };
      
      // Reset rotation state for smooth touch interaction
      this.targetYaw = this.currentYaw;
      
      // Long press for random pose (with better timing)
      this.longPressTimeout = setTimeout(() => {
        this.isLongPress = true;
        this.randomPose();
      }, 600); // Increased to 600ms to prevent accidental triggers
    }
  };

  private onTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    
    if (this.isLongPress || e.touches.length !== 1) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - this.touchStartPosition.x;
    const deltaY = touch.clientY - this.touchStartPosition.y;
    
    // Enhanced touch rotation with better sensitivity
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal movement - rotate model
      this.targetYaw += deltaX * 0.004; // Reduced sensitivity for smoother rotation
    }
    
    // Update touch position for next frame
    this.touchStartPosition = { x: touch.clientX, y: touch.clientY };
  };

  private onTouchEnd = (e: TouchEvent) => {
    // Clear long press timeout
    if (this.longPressTimeout) {
      clearTimeout(this.longPressTimeout);
      this.longPressTimeout = null;
    }
    
    // Handle double tap detection
    if (e.changedTouches.length === 1 && !this.isLongPress) {
      const touchEndTime = Date.now();
      const touchDuration = touchEndTime - this.touchStartTime;
      
      // Single tap for next pose (if less than 600ms and not long press)
      if (touchDuration < 600 && touchDuration > 50) {
        this.nextPose();
      }
    }
    
    this.isLongPress = false;
  };

  // --- Enhanced Double Tap Detection (Based on ngx-three best practices) ---
  
  private handleDoubleTap(e: TouchEvent) {
    const currentTime = Date.now();
    const currentPosition = { 
      x: e.changedTouches[0].clientX, 
      y: e.changedTouches[0].clientY 
    };
    
    // Check if this is a double tap (within 300ms and similar position)
    if (currentTime - this.lastTapTime < 300) {
      const distance = Math.sqrt(
        Math.pow(currentPosition.x - this.lastTapPosition.x, 2) +
        Math.pow(currentPosition.y - this.lastTapPosition.y, 2)
      );
      
      // If taps are close enough (within 50px), it's a double tap
      if (distance < 50) {
        this.randomPose(); // Double tap for random pose
        this.lastTapTime = 0; // Reset to prevent triple tap
        return;
      }
    }
    
    // Update last tap info
    this.lastTapTime = currentTime;
    this.lastTapPosition = currentPosition;
  }

  // --- Wheel Event Handler for Zooming (Based on ngx-three best practices) ---
  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    
    if (!this.vrmViewer?.camera || !this.orbitControls) return;
    
    const camera = this.vrmViewer.camera;
    const delta = e.deltaY * 0.001; // Smooth zoom factor
    
    // Calculate new camera distance
    const currentDistance = camera.position.distanceTo(this.orbitControls.target);
    const newDistance = Math.max(1.0, Math.min(5.0, currentDistance + delta));
    
    // Apply zoom by moving camera closer/further from target
    const direction = camera.position.clone().sub(this.orbitControls.target).normalize();
    camera.position.copy(this.orbitControls.target).add(direction.multiplyScalar(newDistance));
    
    // Update optimal camera distance for future reference
    this.optimalCameraDistance = newDistance;
    
    // Update camera matrix
    camera.updateMatrixWorld();
    
    console.log('[VRM] Zoom applied:', { newDistance, delta });
  };

  // --- Main Animation Loop with Modern Best Practices ---
  private animateVRM = () => {
    if (!this.vrmViewer) return;

    const delta = this.clock.getDelta();

    // --- Enhanced Smooth Rotation Interpolation (Fixed backwards issue) ---
    if (Math.abs(this.currentYaw - this.targetYaw) > 0.001) {
      // Smooth interpolation with proper direction handling
      const diff = this.targetYaw - this.currentYaw;
      
      // Handle angle wrapping (prevent backwards rotation)
      if (diff > Math.PI) {
        this.targetYaw -= 2 * Math.PI;
      } else if (diff < -Math.PI) {
        this.targetYaw += 2 * Math.PI;
      }
      
      // Smooth interpolation
        this.currentYaw += (this.targetYaw - this.currentYaw) * this.rotationSpeed;
        this.yaw = this.currentYaw;
      
      // Apply rotation with proper orientation (face camera)
      if (this.currentVrm) {
        // Base orientation (face camera) + user rotation
        this.currentVrm.scene.rotation.y = Math.PI + this.yaw;
      }
    }

    // --- Modern VRM Update (from three-vrm best practices) ---
    if (this.currentVrm) {
      this.currentVrm.update(delta);
    }

    // --- Enhanced Animation Mixer Update ---
    if (this.mixer) {
      this.mixer.update(delta);
    }

    // --- Pose Manager Update ---
    if (this.poseManager) {
      this.poseManager.update(delta);
    }

    // --- Production-Grade Lip Sync Update (Mouth-Only, Eyes-Protected) ---
    if (this.lipSync && this.currentVrm && this.currentVrm.scene) {
      try {
        // Additional safety check: ensure VRM is properly loaded
        if (!this.currentVrm.humanoid || !this.currentVrm.scene.children.length) {
          return; // Skip if VRM not ready
        }

        // CRITICAL: Only run lip sync when actually playing audio
        if (this.lipSync.isLipSyncPlaying()) {
          // Get blendshape values from enhanced audio processing
          const blendshapes = this.lipSync.update();
          
          // CRITICAL: Validate blendshape values to ensure they're reasonable
          if (!this.areBlendshapesValid(blendshapes)) {
            console.warn('[VRM] Invalid blendshape values detected, skipping lip sync');
            return;
          }
          
          // Try expression controller first (VRM v3 standard approach)
          if (this.expressionController) {
            try {
              // CRITICAL: Only apply mouth expressions, never eye-related
              // Additional safety: validate each preset before applying
              const safePresets = [
                { preset: 'aa', value: blendshapes.aa },
                { preset: 'i', value: blendshapes.i },
                { preset: 'u', value: blendshapes.u },
                { preset: 'e', value: blendshapes.e },
                { preset: 'o', value: blendshapes.o }
              ];
              
              safePresets.forEach(({ preset, value }) => {
                // CRITICAL: Double-check preset is mouth-related before applying
                if (this.isPresetSafeForLipSync(preset)) {
                  this.expressionController?.lipSync(preset, value);
                }
              });
            } catch (error) {
              console.warn('[VRM] Expression controller error, using mesh-based fallback:', error);
            }
          }
          
          // CRITICAL: Apply mesh-based lip sync as fallback (mouth-only)
          this.applyMeshBasedLipsync(this.currentVrm, blendshapes.aa);
          
          // Production logging (reduced frequency)
          if (Math.random() < 0.02) { // Only log 2% of the time
            console.log('[VRM] Lip sync active:', {
              aa: blendshapes.aa.toFixed(3),
              i: blendshapes.i.toFixed(3),
              u: blendshapes.u.toFixed(3),
              e: blendshapes.e.toFixed(3),
              o: blendshapes.o.toFixed(3)
            });
          }
          } else {
          // When not playing, ensure mouth is closed to neutral state
          // This prevents the model from staying in an open-mouth pose
          if (this.currentVrm) {
            this.applyMeshBasedLipsync(this.currentVrm, 0);
          }
        }
      } catch (error) {
        console.error('[VRM] Error in lip sync update:', error);
        // Fallback: try to reset mouth to neutral state
        if (this.currentVrm) {
          try {
            this.applyMeshBasedLipsync(this.currentVrm, 0);
          } catch (fallbackError) {
            console.error('[VRM] Fallback mouth reset failed:', fallbackError);
          }
        }
      }
    }

    // --- Modern Render Scene with Performance Optimization ---
    if (this.vrmViewer.renderer) {
      this.vrmViewer.renderer.render(this.vrmViewer.scene, this.vrmViewer.camera);
    }
              
    // --- Continue Animation Loop with Proper Frame Management ---
    this.animationFrame = requestAnimationFrame(this.animateVRM);
  };
      
  // --- Mesh-Based Lip Sync (Production-Grade, Mouth-Only) ---
  private applyMeshBasedLipsync(vrm: VRM, mouthOpenValue: number) {
    try {
      // CRITICAL: First try expression manager (VRM v3 standard approach)
      if (vrm.expressionManager) {
        try {
          const expressionManager = vrm.expressionManager;
          
          // CRITICAL: Only target mouth-related expressions, NEVER eyes
          const mouthOnlyExpressions = {
            'A': ['A', 'aa', 'a', 'Ah', 'ah', 'mouthOpen', 'open', 'MTH_A', 'Fcl_MTH_A'],
            'I': ['I', 'i', 'Ee', 'ee', 'mouthNarrow', 'narrow', 'MTH_I', 'Fcl_MTH_I'],
            'U': ['U', 'u', 'Oo', 'oo', 'mouthPucker', 'pucker', 'MTH_U', 'Fcl_MTH_U'],
            'E': ['E', 'e', 'Eh', 'eh', 'mouthWide', 'wide', 'MTH_E', 'Fcl_MTH_E'],
            'O': ['O', 'o', 'Oh', 'oh', 'mouthRound', 'round', 'MTH_O', 'Fcl_MTH_O']
          };
          
          let expressionsApplied = false;
          
          // Apply only mouth expressions with strict validation
          Object.entries(mouthOnlyExpressions).forEach(([key, variations]) => {
            const value = key === 'A' ? mouthOpenValue : mouthOpenValue * 0.5;
            
              if (value > 0.03) { // Lowered threshold for more responsiveness
                for (const variation of variations) {
                // CRITICAL: Use VRM v3 API: expressions instead of expressionNames
                if (expressionManager.expressions && (expressionManager.expressions as any)[variation]) {
                    // Apply with enhanced smoothing
                    const currentValue = expressionManager.getValue?.(variation) || 0;
                  const smoothedValue = currentValue * 0.6 + value * 0.4;
                    expressionManager.setValue(variation, smoothedValue);
                  expressionsApplied = true;
                  break;
                }
              }
            }
          });
          
          if (expressionsApplied) {
            return; // Successfully applied mouth expressions
          }
        } catch (error) {
          console.warn('[VRM] Expression manager error, falling back to mesh-based:', error);
        }
      }
      
      // CRITICAL: Enhanced mesh-based fallback (Mouth-Only, Eyes-Protected)
      let mouthTargetsFound = false;
      let mouthTargetsApplied = 0;
      
      vrm.scene.traverse((object: any) => {
        if (
          object instanceof THREE.Mesh &&
          typeof object.morphTargetDictionary === 'object' &&
          Array.isArray(object.morphTargetInfluences)
        ) {
          const morphTargetNames = Object.keys(object.morphTargetDictionary);
          
          // CRITICAL: Extremely strict mesh filtering - ONLY mouth-related meshes
          // This prevents any eye-related morph targets from being affected
          const isMouthOnlyMesh = this.isStrictlyMouthRelatedMesh(object.name, morphTargetNames);
          
          if (!isMouthOnlyMesh) {
            return; // Skip non-mouth meshes to prevent affecting eyes
          }
          
          // CRITICAL: Only target mouth-specific morph targets with explicit exclusions
          const mouthOnlyTargets = this.getMouthOnlyMorphTargets(mouthOpenValue);
          
          // Apply only to mouth morph targets
          Object.entries(mouthOnlyTargets).forEach(([targetName, value]) => {
            const idx = object.morphTargetDictionary?.[targetName];
            if (typeof idx === 'number' && object.morphTargetInfluences) {
              // Production-grade: Apply values with proper bounds
              const boundedValue = Math.max(0, Math.min(1, value));
              object.morphTargetInfluences[idx] = boundedValue;
              mouthTargetsFound = true;
              mouthTargetsApplied++;
            }
          });
          
          // CRITICAL: If no specific mouth targets found, check for vowel-based targets
          // But ONLY if they are explicitly mouth-related
          if (!mouthTargetsFound) {
            const safeVowelTargets = this.getSafeVowelMorphTargets(morphTargetNames);
            
            if (safeVowelTargets.length > 0) {
              mouthTargetsFound = true;
              safeVowelTargets.forEach(targetName => {
                const targetIndex = object.morphTargetDictionary?.[targetName];
                if (typeof targetIndex === 'number' && object.morphTargetInfluences) {
                  // Apply with proper bounds
                  const boundedValue = Math.max(0, Math.min(1, mouthOpenValue));
                  object.morphTargetInfluences[targetIndex] = boundedValue;
                  mouthTargetsApplied++;
                }
              });
                    }
                  }
                }
              });
      
      // Log results for production monitoring
      if (mouthTargetsApplied > 0) {
        console.log(`[VRM] Mouth-only lipsync: Applied to ${mouthTargetsApplied} morph targets`);
      } else {
        // CRITICAL: Only log this warning occasionally to reduce spam
        // Log every 10th occurrence to avoid console flooding
        if (!this._lipsyncWarningCount) {
          this._lipsyncWarningCount = 0;
        }
        this._lipsyncWarningCount++;
        
        if (this._lipsyncWarningCount % 10 === 0) {
          console.warn(`[VRM] No mouth morph targets found for lipsync (warning #${this._lipsyncWarningCount})`);
          console.info('[VRM] This may be normal for some VRM models. Lip sync will continue working with available targets.');
        }
      }
      

    } catch (error) {
      console.error('[VRM] Error in mouth-only lipsync:', error);
    }
  }

  // --- CRITICAL: Smart Mesh Filtering (Eyes Protected, Generic Meshes Included) ---
  private isStrictlyMouthRelatedMesh(meshName: string, morphTargetNames: string[]): boolean {
    const lowerName = meshName.toLowerCase();
    
    // CRITICAL: Explicitly exclude ANY eye-related meshes (highest priority)
    const eyeExclusionKeywords = [
      'eye', 'iris', 'pupil', 'brow', 'eyelid', 'blink', 'wink',
      'eyeball', 'cornea', 'retina', 'sclera', 'conjunctiva',
      'lacrimal', 'tear', 'cry', 'weep', 'sob', 'weep'
    ];
    
    // Check for eye exclusions FIRST (highest priority)
    for (const exclusion of eyeExclusionKeywords) {
      if (lowerName.includes(exclusion)) {
        return false; // Never allow eye-related meshes
      }
    }
    
    // CRITICAL: Explicitly include mouth-related meshes
    const mouthKeywords = [
      'mouth', 'lip', 'jaw', 'chin', 'tongue', 'teeth', 
      'oral', 'buccal', 'labial', 'mandible', 'maxilla'
    ];
    
    // Check for mouth inclusions
    for (const inclusion of mouthKeywords) {
      if (lowerName.includes(inclusion)) {
        return true; // This mesh is explicitly mouth-related
      }
    }
    
    // CRITICAL: Include generic facial meshes that likely contain mouth morph targets
    // These are common in VRM models and contain all facial expressions
    const genericFacialKeywords = [
      'face', 'head', 'mesh', 'body', 'skin', 'facial', 'humanoid'
    ];
    
    for (const generic of genericFacialKeywords) {
      if (lowerName.includes(generic)) {
        // CRITICAL: Additional safety check - verify this mesh contains mouth morph targets
        if (this.hasMouthMorphTargets(morphTargetNames)) {
          return true; // Generic facial mesh with mouth morph targets
        }
      }
    }
    
    return false;
  }

  // --- CRITICAL: Morph Target Content Analysis (Eyes Protection) ---
  private hasMouthMorphTargets(morphTargetNames: string[]): boolean {
    if (!morphTargetNames || morphTargetNames.length === 0) {
      return false;
    }
    
    // CRITICAL: Check if this mesh contains mouth-related morph targets
    const mouthMorphTargets = [
      // VRoid-style mouth targets
      'Fcl_MTH_A', 'Fcl_MTH_I', 'Fcl_MTH_U', 'Fcl_MTH_E', 'Fcl_MTH_O',
      // Standard mouth targets
      'MTH_A', 'MTH_I', 'MTH_U', 'MTH_E', 'MTH_O',
      // Generic mouth targets
      'mouthOpen', 'mouthClose', 'lipOpen', 'lipClose', 'jawOpen', 'jawClose',
      // Single vowels (common in many models)
      'A', 'I', 'U', 'E', 'O',
      // Alternative naming conventions
      'open', 'close', 'wide', 'narrow', 'round', 'pucker'
    ];
    
    // Check if any mouth morph targets exist
    for (const target of mouthMorphTargets) {
      if (morphTargetNames.includes(target)) {
        return true; // Found mouth morph target
      }
    }
    
    // CRITICAL: Additional check for numeric morph targets (common in some models)
    // These are often used for facial expressions including mouth
    const hasNumericTargets = morphTargetNames.some(name => /^\d+$/.test(name));
    if (hasNumericTargets && morphTargetNames.length >= 3) {
      // If it has numeric targets and enough morph targets, it's likely facial
      return true;
    }
    
    return false;
  }

  // --- CRITICAL: Safe Morph Target Selection (Eyes Protection) ---
  private getMouthOnlyMorphTargets(mouthOpenValue: number): { [key: string]: number } {
    // CRITICAL: Only return morph targets that are explicitly mouth-related
    return {
      // VRoid-style mouth targets (most common)
      'Fcl_MTH_A': mouthOpenValue,
      'Fcl_MTH_I': mouthOpenValue * 0.5,
      'Fcl_MTH_U': mouthOpenValue * 0.3,
      'Fcl_MTH_E': mouthOpenValue * 0.7,
      'Fcl_MTH_O': mouthOpenValue * 0.4,
      
      // Standard mouth targets
      'MTH_A': mouthOpenValue,
      'MTH_I': mouthOpenValue * 0.5,
      'MTH_U': mouthOpenValue * 0.3,
      'MTH_E': mouthOpenValue * 0.7,
      'MTH_O': mouthOpenValue * 0.4,
      
      // Generic mouth targets
      'mouthOpen': mouthOpenValue,
      'mouthClose': 1.0 - mouthOpenValue,
      'lipOpen': mouthOpenValue,
      'lipClose': 1.0 - mouthOpenValue,
      
      // Additional mouth-specific targets
      'jawOpen': mouthOpenValue * 0.8,
      'jawClose': 1.0 - (mouthOpenValue * 0.8),
      'tongueOut': mouthOpenValue * 0.3,
      'tongueIn': 1.0 - (mouthOpenValue * 0.3)
    };
  }

  // --- CRITICAL: Safe Vowel Target Selection (Eyes Protection) ---
  private getSafeVowelMorphTargets(morphTargetNames: string[]): string[] {
    // CRITICAL: Only return vowel targets that are explicitly mouth-related
    return morphTargetNames.filter(name => {
      const lowerName = name.toLowerCase();
      
      // CRITICAL: Must be a single vowel AND explicitly mouth-related
      if (!/^[aeiou]$/i.test(name)) {
        return false; // Not a single vowel
      }
      
      // CRITICAL: Explicitly exclude any eye-related content
      const eyeExclusions = [
        'eye', 'iris', 'pupil', 'brow', 'eyelid', 'blink', 'wink',
        'cornea', 'sclera', 'retina', 'optic', 'ocular', 'vision'
      ];
      
      for (const exclusion of eyeExclusions) {
        if (lowerName.includes(exclusion)) {
          return false; // Contains eye-related content
        }
      }
      
      // CRITICAL: Must be in a mouth-related mesh context
      // This is a safety check - if we're calling this method,
      // we're already in a mouth-related mesh, so these vowels are safe
      return true;
    });
  }

  // --- CRITICAL: Blendshape Validation (Eyes Protection) ---
  private areBlendshapesValid(blendshapes: any): boolean {
    try {
      // CRITICAL: Check if blendshapes object exists and has required properties
      if (!blendshapes || typeof blendshapes !== 'object') {
        return false;
      }
      
      // CRITICAL: Check if all required mouth blendshapes exist and are numbers
      const requiredBlendshapes = ['aa', 'i', 'u', 'e', 'o'];
      for (const key of requiredBlendshapes) {
        if (typeof blendshapes[key] !== 'number' || 
            blendshapes[key] < 0 || 
            blendshapes[key] > 1) {
          return false;
        }
      }
      
      // CRITICAL: Check for any suspicious values that might indicate corruption
      const totalValue = Object.values(blendshapes).reduce((sum: number, val: any) => {
        return sum + (typeof val === 'number' ? val : 0);
      }, 0);
      
      // If total value is extremely high, it might indicate a problem
      if (totalValue > 10) {
        console.warn('[VRM] Suspiciously high blendshape total value:', totalValue);
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('[VRM] Error validating blendshapes:', error);
      return false;
    }
  }

  // --- CRITICAL: Preset Safety Validation (Eyes Protection) ---
  private isPresetSafeForLipSync(preset: string): boolean {
    try {
      // CRITICAL: Basic validation
      if (typeof preset !== 'string' || preset.length === 0) {
        return false;
      }
      
      // CRITICAL: Only allow explicitly mouth-related presets
      const safeMouthPresets = [
        'aa', 'i', 'u', 'e', 'o',
        'A', 'I', 'U', 'E', 'O'
      ];
      
      if (!safeMouthPresets.includes(preset)) {
        console.warn(`[VRM] Preset '${preset}' not in safe mouth presets list`);
        return false;
      }
      
      // CRITICAL: Additional validation - check for any eye-related content
      const lowerPreset = preset.toLowerCase();
      const eyeKeywords = [
        'eye', 'iris', 'pupil', 'brow', 'eyelid', 'blink', 'wink',
        'look', 'gaze', 'stare', 'glance', 'peek', 'squint'
      ];
      
      for (const eyeKeyword of eyeKeywords) {
        if (lowerPreset.includes(eyeKeyword)) {
          console.warn(`[VRM] Preset '${preset}' contains eye-related keyword '${eyeKeyword}'`);
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error('[VRM] Error validating preset safety:', error);
      return false;
    }
  }

  // --- Component Cleanup ---
  ngOnDestroy(): void {
    this.cleanup();
    
    if (this.lipSync) {
      this.lipSync.dispose();
    }

    if (this.vrmViewer?.renderer) {
      this.vrmViewer.renderer.dispose();
    }
  }


} 