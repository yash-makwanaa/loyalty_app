import { WebPlugin, registerPlugin } from '@capacitor/core';
import { Event } from 'src/app/core/interfaces/event';

export interface WebViewPlugin {
  show(options: { value: string }): Promise<{ html: string }>;
}

export abstract class WebViewClassPlugin extends WebPlugin {
  abstract show(options: { value: string }): Promise<{ html: string }>;
}

export type CallbackID = string;

export interface MyData {
  data: string;
  event?: Event;
  endOfScrape: boolean;
  status?: string;
}

export type WebViewPluginCallback = (message: MyData | null, err?: any) => void;

export interface MyPlugin {
  show(
    options: { events: string; platform: string },
    callback: WebViewPluginCallback,
  ): Promise<CallbackID>;
}

export interface DevicePlugin {
  getDeviceInfo(): Promise<{ carrier: string }>;
}

export interface OAuthWebViewPlugin {
  show(
    options: { oauthUrl: string; redirectUrl: string },
    callback: WebViewPluginCallback,
  ): Promise<{ data: string }>;
}

export interface LogoutPlugin {
  logout(): Promise<{ data: string }>;
}

export const WebView = registerPlugin<MyPlugin>('CashoWebView');
export const Device = registerPlugin<DevicePlugin>('CashoDevice');
export const OAuthWebViewPlugin = registerPlugin<OAuthWebViewPlugin>('OAuthWebViewPlugin');
export const LogoutPlugin = registerPlugin<LogoutPlugin>('LogoutPlugin');
