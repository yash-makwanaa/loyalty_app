import { HttpClient, HttpContext, HttpContextToken } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map } from 'rxjs';
import { HIDE_LOADER_ON_RESPONSE } from 'src/app/core/intercepter/loader.interceptor';
import { Campaign, Quest } from 'src/app/core/interfaces/quest';
import { AuthService } from 'src/app/core/services/auth.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class QuestsService {
  constructor(private _http: HttpClient, private _authService: AuthService) {}

  getCampaigns(): Observable<Campaign[]> {
    return this._http.get<any>(`${environment.baseUrl}/quest-hub/campaigns/`).pipe(
      map((res) => {
        const campaigns = res.map((x: any) => {
          const campaign: Campaign = {
            id: x.campaign_id,
            name: x.name,
            logo: x.logo,
            questsCount: x.quest_count,
            totalPoints: x.total_points,
          };
          return campaign;
        });

        return campaigns;
      }),
      catchError(this._authService.handleError),
    );
  }
  getQuestDetails(questId: string): Observable<Quest> {
    return this._http.get<any>(`${environment.baseUrl}/quest-hub/quests/${questId}/`).pipe(
      map((res) => {
        const quest: Quest = {
          id: res.quest_id,
          info: res.quest_display_text,
          handle: res.handle,
          bannerSrc: res.banner_asset,
          actions: res.actions,
        };
        return quest;
      }),
      catchError(this._authService.handleError),
    );
  }

  questAction(quest_action_id: string): Observable<void> {
    const context = new HttpContext().set(HIDE_LOADER_ON_RESPONSE, false);
    return this._http
      .post<any>(
        `${environment.baseUrl}/quest-hub/user-quest/`,
        { quest_action_id: quest_action_id },
        { context: context },
      )
      .pipe(catchError(this._authService.handleError));
  }

  getCampaignDetails(campaignId: string): Observable<Campaign> {
    return this._http
      .get<any>(`${environment.baseUrl}/quest-hub/quests/?campaign_id=${campaignId}`)
      .pipe(
        map((res) => {
          const quests = res.quests.map((q: any) => {
            const quest: Quest = {
              id: q.quest_id,
              points: q.points,
              img: q.img,
              info: q.quest_display_text,
              handle: q.handle,
              platform: q.platform,
              completedTasks: q.completed_tasks,
              totalTasks: q.total_tasks,
            };
            return quest;
          });
          const campaign: Campaign = {
            id: res.campaign_id,
            name: res.name,
            logo: res.logo,
            about: res.about,
            links: res.links,
            quests: quests,
            totalPoints: res.total_points,
            earnedPoints: res.earned_points,
          };
          return campaign;
        }),
        catchError(this._authService.handleError),
      );
  }
}
