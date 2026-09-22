import { Injectable } from '@angular/core';
import { loadVRMAnimation } from '../components/element/vrm-animation/loadVRMAnimation';
import { VRMAnimation } from '../components/element/vrm-animation/VRMAnimation';

export interface AnimationInfo {
  name: string;
  url: string;
  category?: 'idle' | 'gesture' | 'dance' | 'action';
}

@Injectable({
  providedIn: 'root'
})
export class AnimationService {
  private availableAnimations: AnimationInfo[] = [
    {
      name: 'Greeting',
      url: 'assets/models/greeting.vrma',
      category: 'gesture'
    },

    {
      name: 'Peace Sign',
      url: 'assets/models/peaceSign.vrma',
      category: 'gesture'
    },
    {
      name: 'Squat',
      url: 'assets/models/squat.vrma',
      category: 'action'
    },
    {
      name: 'Spin',
      url: 'assets/models/spin.vrma',
      category: 'action'
    },
    {
      name: 'Show Full Body',
      url: 'assets/models/showFullBody.vrma',
      category: 'gesture'
    }
  ];

  private previousAnimation: string = '';

  constructor() {
    // In the future, this could be loaded from a configuration file
    // or dynamically discovered from the assets folder
  }

  /**
   * Get all available animations
   */
  getAvailableAnimations(): AnimationInfo[] {
    return [...this.availableAnimations];
  }

  /**
   * Get animations by category
   */
  getAnimationsByCategory(category: string): AnimationInfo[] {
    return this.availableAnimations.filter(anim => anim.category === category);
  }

  /**
   * Get a random animation, avoiding the previous one
   */
  getRandomAnimation(): AnimationInfo {
    if (this.availableAnimations.length === 0) {
      throw new Error('No animations available');
    }

    let randomAnimation: AnimationInfo;
    do {
      randomAnimation = this.availableAnimations[Math.floor(Math.random() * this.availableAnimations.length)];
    } while (randomAnimation.name === this.previousAnimation && this.availableAnimations.length > 1);

    this.previousAnimation = randomAnimation.name;
    return randomAnimation;
  }

  /**
   * Load and return a VRM animation
   */
  async loadAnimation(animationInfo: AnimationInfo): Promise<VRMAnimation | null> {
    try {
      console.log(`[AnimationService] Loading animation: ${animationInfo.name} from ${animationInfo.url}`);
      
      const animation = await loadVRMAnimation(animationInfo.url);
      
      if (!animation) {
        console.error(`[AnimationService] Animation ${animationInfo.name} returned null`);
        return null;
      }

      // Validate animation object
      if (typeof animation.createAnimationClip !== 'function') {
        console.error(`[AnimationService] Animation ${animationInfo.name} is missing createAnimationClip method`);
        return null;
      }

      if (!animation.duration || animation.duration <= 0) {
        console.warn(`[AnimationService] Animation ${animationInfo.name} has invalid duration: ${animation.duration}`);
        // Don't return null for duration issues, just warn
      }

      console.log(`[AnimationService] Successfully loaded animation: ${animationInfo.name} (duration: ${animation.duration}s)`);
      return animation;
    } catch (error) {
      console.error(`[AnimationService] Failed to load animation ${animationInfo.name}:`, error);
      return null;
    }
  }

  /**
   * Load a random animation
   */
  async loadRandomAnimation(): Promise<{ animation: VRMAnimation | null; info: AnimationInfo }> {
    const animationInfo = this.getRandomAnimation();
    const animation = await this.loadAnimation(animationInfo);
    return { animation, info: animationInfo };
  }

  /**
   * Add animation to the available list
   */
  addAnimation(animation: AnimationInfo): void {
    this.availableAnimations.push(animation);
  }

  /**
   * Remove animation from the available list
   */
  removeAnimation(animationName: string): void {
    this.availableAnimations = this.availableAnimations.filter(anim => anim.name !== animationName);
  }

  /**
   * Get animation by name
   */
  getAnimationByName(name: string): AnimationInfo | undefined {
    return this.availableAnimations.find(anim => anim.name === name);
  }
} 