import { inject, Injectable, InjectionToken } from '@angular/core';
import { AppState } from '@capacitor/app';
import { Store } from '@ngrx/store';
import { BaseHandler } from 'src/app/shared/services/base-handler';
import { IMessage } from 'src/app/shared/services/imessage';
import { questActionFailed, questActionSuccess } from '../state/quests.actions';
import { registerInjectionToken } from 'src/app/shared/services/injection-token-registry.service';

export const QUEST_PLATFORM_NAME = 'quest';
export const QuestInjectToken: InjectionToken<BaseHandler> = new InjectionToken<BaseHandler>(
  QUEST_PLATFORM_NAME,
);

registerInjectionToken(QUEST_PLATFORM_NAME, QuestInjectToken);

@Injectable()
export class QuestMessageHandler extends BaseHandler {
  private _store = inject(Store<AppState>);

  override handleMessage(message: IMessage): void {
    if (message.type === 'USER_QUEST_ACTION_COMPLETED') {
      this.handleTaskCompleted(message.data);
    } else if (message.type === 'USER_QUEST_ACTION_FAILED') {
      this.handleTaskFailed(message.data);
    }
  }

  handleTaskCompleted(data: any) {
    this._store.dispatch(
      questActionSuccess({
        campaignId: data.campaign_id,
        questId: data.quest_id,
        questActionId: data.quest_action_id,
      }),
    );
  }

  handleTaskFailed(data: any) {
    this._store.dispatch(
      questActionFailed({
        campaignId: data.campaign_id,
        questId: data.quest_id,
        questActionId: data.quest_action_id,
      }),
    );
  }
}
