import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMAnimation } from './VRMAnimation';
import { VRMAnimationLoaderPlugin } from './VRMAnimationLoaderPlugin';

const loader = new GLTFLoader();
loader.register((parser) => new VRMAnimationLoaderPlugin(parser));

export async function loadVRMAnimation(url: string): Promise<VRMAnimation | null> {
  try {
    console.log(`[loadVRMAnimation] Loading animation from: ${url}`);
    
    const gltf = await loader.loadAsync(url);
    
    if (!gltf || !gltf.userData) {
      console.error('[loadVRMAnimation] Invalid GLTF data');
      return null;
    }

    const vrmAnimations: VRMAnimation[] = gltf.userData['vrmAnimations'];
    
    if (!vrmAnimations || vrmAnimations.length === 0) {
      console.error('[loadVRMAnimation] No VRM animations found in GLTF');
      return null;
    }

    const vrmAnimation: VRMAnimation | undefined = vrmAnimations[0];
    
    if (!vrmAnimation) {
      console.error('[loadVRMAnimation] First VRM animation is undefined');
      return null;
    }

    console.log(`[loadVRMAnimation] Successfully loaded animation with duration: ${vrmAnimation.duration}s`);
    return vrmAnimation;
  } catch (error) {
    console.error(`[loadVRMAnimation] Failed to load animation from ${url}:`, error);
    return null;
  }
} 