import { BaseHandler } from './base';

export const platformsRegistry: { [key: string]: BaseHandler } = {};
export function registerPlatform(platform: string) {
  return function (targetClass: any) {
    if (targetClass.prototype instanceof BaseHandler) {
      platformsRegistry[platform] = new targetClass();
    }
  };
}
