import { InjectionToken } from '@angular/core';
import { BaseHandler } from './base-handler';

export const injectionTokenRegistry: { [key: string]: InjectionToken<BaseHandler> } = {};
export function registerInjectionToken(
  serviceName: string,
  injectionToken: InjectionToken<BaseHandler>,
) {
  injectionTokenRegistry[serviceName] = injectionToken;
}
