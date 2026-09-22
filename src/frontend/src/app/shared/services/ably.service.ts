import { Injectable, Injector } from '@angular/core';
import { InboundMessage, messageCallback, Realtime } from 'ably';
import { environment } from 'src/environments/environment';
import { BaseHandler } from './base-handler';
import { injectionTokenRegistry } from './injection-token-registry.service';

@Injectable({ providedIn: 'root' })
export class AblyService {
  ably?: Realtime;
  constructor(private _injector: Injector) {}

  async connect() {
    this.ably = new Realtime(environment.ablyKey);
    await this.ably.connection.once('connected');
  }

  async subscribe(channel: string, messageName: string): Promise<messageCallback<InboundMessage>> {
    const listener: messageCallback<InboundMessage> = (message) => {
      if (messageName in injectionTokenRegistry) {
        const InjectionToken = injectionTokenRegistry[messageName];
        if (InjectionToken) {
          const baseHandler = this._injector.get<BaseHandler>(InjectionToken);
          if (message.data.type) {
            baseHandler.handleMessage({
              type: message.data.type,
              data: message.data,
              name: message.name,
            });
          } else {
            // The message doesn't contain a name
          }
        } else {
          // A message handler is not connected for a given message name
        }
      }
    };
    this.ably?.channels.get(channel).subscribe(listener);
    return listener;
  }

  disconnect(channel: string, listener?: messageCallback<InboundMessage>) {
    if (listener) {
      this.ably?.channels.get(channel).unsubscribe(listener);
    }
    this.ably?.close();
  }
}
