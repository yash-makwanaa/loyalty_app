export interface VRMCVRMAnimation {
  humanoid: {
    humanBones: { [name: string]: { node: number } };
  };
  expressions?: {
    preset?: { [name: string]: { node: number } };
    custom?: { [name: string]: { node: number } };
  };
  lookAt?: { node: number };
} 