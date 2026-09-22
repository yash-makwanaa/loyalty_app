import { inject, Injectable, InjectionToken } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { BaseHandler } from 'src/app/shared/services/base-handler';
import { IMessage } from 'src/app/shared/services/imessage';
import { registerInjectionToken } from 'src/app/shared/services/injection-token-registry.service';
import { sendMessageFailed, sendMessageSuccess } from 'src/app/views/ai/state/chat.actions';

export const CHAT_FEATURE_NAME = 'chat';
export const ChatInjectToken: InjectionToken<BaseHandler> = new InjectionToken<BaseHandler>(
  CHAT_FEATURE_NAME,
);

registerInjectionToken(CHAT_FEATURE_NAME, ChatInjectToken);

@Injectable()
export class ChatHandler extends BaseHandler {
  private _store = inject(Store<AppState>);

  override handleMessage(message: IMessage): void {
    if (message.type === 'ASSISTANT') {
      this.handleTaskCompleted(message.data, message.name ?? '');
    } else if (message.type === 'ASSISTANT_FAILED') {
      this.handleTaskFailed(message.data, message.name ?? '');
    }
  }

  handleTaskCompleted(data: any, serviceName: string) {
    this._store.dispatch(
      sendMessageSuccess({
        messages: data.messages,
        serviceName: serviceName,
      }),
    );
  }

  handleTaskFailed(data: any, serviceName: string) {
    this._store.dispatch(
      sendMessageFailed({
        error: data,
        serviceName: serviceName,
      }),
    );
  }
}
