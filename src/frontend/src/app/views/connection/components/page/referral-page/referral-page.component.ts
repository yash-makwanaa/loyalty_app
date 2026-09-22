import { Clipboard } from '@angular/cdk/clipboard';
import { AsyncPipe, CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { AppLauncher } from '@capacitor/app-launcher';
import { Share } from '@capacitor/share';
import { Store } from '@ngrx/store';
import { Observable, take } from 'rxjs';
import { Referral } from 'src/app/core/interfaces/referral';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { HeaderComponent } from 'src/app/shared/components/element/header/header.component';
import { AnalyticsService } from 'src/app/shared/services/analytics.service';
import { getReferralData } from '../../../state/referral.actions';
import { selectReferralData } from '../../../state/referral.selector';

@Component({
    selector: 'app-referral-page',
    templateUrl: './referral-page.component.html',
    styleUrls: ['./referral-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, HeaderComponent, AsyncPipe]
})
export class ReferralPageComponent implements OnInit {
  private _store = inject(Store<AppState>);
  private _clipboard = inject(Clipboard);
  private _ref = inject(ChangeDetectorRef);
  showCopiedText: boolean = false;
  private _analyticsService = inject(AnalyticsService);

  referral$: Observable<Referral> = this._store.select(selectReferralData);

  async openWhatsapp() {
    this._analyticsService.log('referral_share_on_whatsapp');
    this.referral$.pipe(take(1)).subscribe(async (x) => {
      await AppLauncher.openUrl({ url: `https://wa.me/?text=${x.referral_link}` });
    });
  }

  ngOnInit(): void {
    this._store.dispatch(getReferralData());
  }

  copyReferralCode(code: string) {
    const textCopied = this._clipboard.copy(code);
    if (textCopied) {
      this.showCopiedText = true;
    }
    setTimeout(() => {
      this.showCopiedText = false;
      this._ref.detectChanges();
    }, 1000);
  }

  onShare() {
    this._analyticsService.log('referral_share_on_other_platform');
    this.referral$.pipe(take(1)).subscribe(async (x) => {
      await Share.share({
        title: 'See cool stuff',
        text: `Hey! I've been using Datalayer to monetize my data and gain insights into my shopping habits, travel preferences, spending patterns, viewing choices, and workout routines. Give it a try with my link and get 100 points
        `,
        url: x.referral_link,
        dialogTitle: 'Share with buddies',
      });
    });
  }
}
