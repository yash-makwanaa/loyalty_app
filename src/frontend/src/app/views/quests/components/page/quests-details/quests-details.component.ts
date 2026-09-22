import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { MatBottomSheet, MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { Router } from '@angular/router';
import { ofType } from '@ngrx/effects';
import { ActionsSubject, Store } from '@ngrx/store';
import { InboundMessage, messageCallback } from 'ably';
import { Observable, Subscription, take } from 'rxjs';
import { Platform } from 'src/app/core/interfaces/platform';
import { Action, Quest } from 'src/app/core/interfaces/quest';
import { DataService } from 'src/app/core/services/data.service';
import { LoaderService } from 'src/app/core/services/loader.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { ConnectionSuccessComponent } from 'src/app/shared/components/element/connection-success/connection-success.component';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AblyService } from 'src/app/shared/services/ably.service';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import {
  setUpAccountSuccess,
  verifyCodeSuccess,
} from 'src/app/views/connection/state/data.actions';
import { getPlatformByKey } from 'src/app/views/connection/state/data.selector';
import { getUser } from 'src/app/views/onboarding/state/user.selector';
import { QUEST_PLATFORM_NAME } from '../../../services/quest-message-handler.service';
import {
  getQuestDetails,
  questAction,
  questActionFailed,
  questActionSuccess,
} from '../../../state/quests.actions';
import { selectQuestById } from '../../../state/quests.selector';
import { QuestsCardComponent } from '../../elements/quests-card/quests-card.component';

type ActionWithPlatform = { platform: Platform };

@Component({
    selector: 'app-quests-details',
    templateUrl: './quests-details.component.html',
    styleUrls: ['./quests-details.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        HeaderComponent,
        QuestsCardComponent,
        MatBottomSheetModule,
        ConnectionSuccessComponent,
    ]
})
export class QuestsDetailsComponent implements OnInit, OnDestroy {
  private readonly _router = inject(Router);
  private readonly _ref = inject(ChangeDetectorRef);
  private readonly _store = inject(Store<AppState>);
  private readonly _actionsSubject = inject(ActionsSubject);
  private readonly _dataService = inject(DataService);
  private readonly _bottomSheet = inject(MatBottomSheet);
  private readonly _analyticsService = inject(AnalyticsService);
  private readonly _ablyService = inject(AblyService);
  private readonly _loaderService = inject(LoaderService);

  private _successSubscription?: Subscription;
  private _questActionLoaderSubscription?: Subscription;

  protected quest: Quest;
  protected platform?: Platform;
  protected quest$?: Observable<Quest | undefined>;
  protected campaignId: string;
  protected ablyListener?: messageCallback<InboundMessage>;

  constructor() {
    this.quest = this._router.getCurrentNavigation()?.extras?.state?.['quest'];
    this.campaignId = this._router.getCurrentNavigation()?.extras?.state?.['campaignId'];

    this._successSubscription = this._actionsSubject
      .pipe(ofType(...[verifyCodeSuccess, setUpAccountSuccess]), take(1))
      .subscribe((x: ActionWithPlatform) => {
        setTimeout(() => {
          if (this._successSubscription) {
            this.openSuccessBottomSheet(x.platform);
          }
        }, 1000);
      });

    this._questActionLoaderSubscription = this._actionsSubject
      .pipe(ofType(...[questActionSuccess, questActionFailed]))
      .subscribe(() => {
        this._loaderService.hideLoader();
      });
  }

  ngOnDestroy(): void {
    this._successSubscription?.unsubscribe();
    this._questActionLoaderSubscription?.unsubscribe();
    this._ablyService.disconnect(QUEST_PLATFORM_NAME, this.ablyListener);
  }

  openSuccessBottomSheet(platform: Platform): void {
    this._bottomSheet.open(ConnectionSuccessComponent, {
      data: { points: platform.active_bonus },
    });
    this._ref.detectChanges();
  }

  ngOnInit(): void {
    if (this.quest.id) {
      this._store.dispatch(
        getQuestDetails({ campaignId: this.campaignId, questId: this.quest.id }),
      );
      this.quest$ = this._store.select(selectQuestById(this.campaignId, this.quest.id));
      this._store.select(getPlatformByKey(this.quest.platform)).subscribe((x) => {
        this.platform = x;
      });
    }
  }

  pendingActions(actions?: Action[]): Action[] | undefined {
    return actions?.filter((action) => !action.completed);
  }

  completedActions(actions?: Action[]): Action[] | undefined {
    return actions?.filter((action) => action.completed);
  }

  openSetup(): void {
    this._analyticsService.log('quest_page_data_setup', {
      platform_name: this.platform?.display_name,
    });
    if (this.platform) this._dataService.setUpDataConnection(this.platform);
  }

  refresh(): void {
    if (this.quest.id) {
      this._analyticsService.log('quest_status_refreshed', {
        quest_id: this.quest.id,
      });
      this._store.dispatch(
        getQuestDetails({ campaignId: this.campaignId, questId: this.quest.id }),
      );
    }
  }

  async questAction(action: Action): Promise<void> {
    await this._ablyService.connect();

    if (this.quest.id && action.quest_action_id) {
      this._analyticsService.log('quest_action_performed', {
        quest_id: this.quest.id,
        quest_action_id: action.quest_action_id,
      });
      this._store.dispatch(
        questAction({
          campaignId: this.campaignId,
          questId: this.quest.id,
          questActionId: action.quest_action_id,
        }),
      );
    }

    this._store.select(getUser).subscribe(async (x) => {
      if (x.user_id) {
        this.ablyListener = await this._ablyService.subscribe(x.user_id, QUEST_PLATFORM_NAME);
      }
    });
  }
}
