import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';
import { NetworkRestService } from './network-rest.service';
import { StorageService } from './storage.service';
import { environment } from 'src/environments/environment';

export interface Group {
  id: string;
  name: string;
  description?: string;
  type: 'public' | 'private';
  memberCount: number;
  createdAt: string;
  imageUrl?: string;
  inviteCode?: string;
}

export interface GroupMember {
  userId: string;
  role: string;
  joinedAt: string;
  firstName?: string | null;
  profilePic?: string | null;
}

export interface JoinGroupResponse {
  success: boolean;
  group: Group;
  members: GroupMember[];
}

export interface GroupsResponse {
  groups: Group[];
  total: number;
  limit: number;
  offset: number;
}

export interface GroupDetailsResponse {
  group: Group;
  isMember: boolean;
  members: GroupMember[];
}

export interface ActivityFeed {
  id: string;
  userId: string;
  activityType: string;
  source: string;
  sourceId: string;
  marketId?: string;
  tokenId?: string;
  outcome?: string;
  action?: string;
  amount?: number;
  price?: number;
  pnl?: number;
  visibility: string;
  sharedGroups?: string[];
  metadata?: {
    marketTitle?: string;
    marketDescription?: string;
    tokenSymbol?: string;
    imageUrl?: string;
    conditionId?: string;
    outcomePrice?: number;
    valueInUSD?: number;
    slug?: string;
    labels?: string[];
  };
  createdAt: string;
  userFirstName?: string | null; // Added for displaying user name
}

export interface FeedResponse {
  activities: ActivityFeed[];
  total: number;
  hasMore: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class SocialTradingService extends NetworkRestService {
  private _http = inject(HttpClient);
  private _storageService = inject(StorageService);
  private readonly BASE_URL = `${environment.apiUrl}/api/social-trading`;

  private async getAuthHeaders(): Promise<HttpHeaders> {
    const token = await this._storageService.getItem<any>('TOKEN');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token?.access_token ? { Authorization: `Bearer ${token.access_token}` } : {}),
    });
  }

  getGroups(type?: 'public' | 'private', search?: string, sortBy?: 'memberCount' | 'createdAt', limit = 20, offset = 0): Observable<GroupsResponse> {
    let url = `${this.BASE_URL}/groups?limit=${limit}&offset=${offset}`;
    if (type) {
      url += `&type=${type}`;
    }
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }
    if (sortBy) {
      url += `&sortBy=${sortBy}`;
    }
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) => this._http.get<any>(url, { headers })),
      map((response: any) => {
        // Transform snake_case to camelCase
        return {
          groups: (response.groups || []).map((g: any) => ({
            id: g.id,
            name: g.name,
            description: g.description,
            type: g.type,
            memberCount: g.member_count || g.memberCount || 0,
            createdAt: g.created_at || g.createdAt,
            imageUrl: g.image_url || g.imageUrl,
            inviteCode: g.invite_code || g.inviteCode,
          })),
          total: response.total || 0,
          limit: response.limit || limit,
          offset: response.offset || offset,
        } as GroupsResponse;
      }),
      catchError(this.handleError)
    );
  }

  getMyGroups(limit = 20, offset = 0): Observable<GroupsResponse> {
    const url = `${this.BASE_URL}/groups/my-groups?limit=${limit}&offset=${offset}`;
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) => this._http.get<GroupsResponse>(url, { headers })),
      catchError(this.handleError)
    );
  }

  getGroupById(groupId: string): Observable<GroupDetailsResponse> {
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) => this._http.get<any>(`${this.BASE_URL}/groups/${groupId}`, { headers })),
      map((response: any) => {
        // Transform snake_case to camelCase
        return {
          group: {
            id: response.group.id,
            name: response.group.name,
            description: response.group.description,
            type: response.group.type,
            memberCount: response.group.member_count || response.group.memberCount || 0,
            createdAt: response.group.created_at || response.group.createdAt,
            imageUrl: response.group.image_url || response.group.imageUrl,
            inviteCode: response.group.invite_code || response.group.inviteCode,
          },
          isMember: response.is_member !== undefined ? response.is_member : response.isMember,
          members: (response.members || []).map((m: any) => ({
            userId: m.user_id || m.userId,
            role: m.role,
            joinedAt: m.joined_at || m.joinedAt,
            firstName: m.first_name || m.firstName || null,
            profilePic: m.profile_pic || m.profilePic || null,
          })),
        } as GroupDetailsResponse;
      }),
      catchError(this.handleError)
    );
  }

  joinGroupByInviteCode(inviteCode: string, first_name?: string): Observable<JoinGroupResponse> {
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) =>
        this._http.post<any>(
          `${this.BASE_URL}/groups/join-by-code`,
          { inviteCode: inviteCode.toUpperCase(), first_name },
          { headers }
        )
      ),
      map((response: any) => {
        // Transform snake_case to camelCase
        return {
          success: response.success !== undefined ? response.success : true,
          group: {
            id: response.group.id,
            name: response.group.name,
            description: response.group.description,
            type: response.group.type,
            memberCount: response.group.member_count || response.group.memberCount || 0,
            createdAt: response.group.created_at || response.group.createdAt,
            imageUrl: response.group.image_url || response.group.imageUrl,
            inviteCode: response.group.invite_code || response.group.inviteCode,
          },
          members: (response.members || []).map((m: any) => ({
            userId: m.user_id || m.userId,
            role: m.role,
            joinedAt: m.joined_at || m.joinedAt,
            firstName: m.first_name || m.firstName || null,
            profilePic: m.profile_pic || m.profilePic || null,
          })),
        } as JoinGroupResponse;
      }),
      catchError(this.handleError)
    );
  }

  joinGroup(groupId: string, inviteCode?: string, first_name?: string): Observable<JoinGroupResponse> {
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) =>
        this._http.post<any>(`${this.BASE_URL}/groups/${groupId}/join`, { inviteCode, first_name }, { headers })
      ),
      map((response: any) => {
        // Transform snake_case to camelCase
        return {
          success: response.success !== undefined ? response.success : true,
          group: {
            id: response.group.id,
            name: response.group.name,
            description: response.group.description,
            type: response.group.type,
            memberCount: response.group.member_count || response.group.memberCount || 0,
            createdAt: response.group.created_at || response.group.createdAt,
            imageUrl: response.group.image_url || response.group.imageUrl,
            inviteCode: response.group.invite_code || response.group.inviteCode,
          },
          members: (response.members || []).map((m: any) => ({
            userId: m.user_id || m.userId,
            role: m.role,
            joinedAt: m.joined_at || m.joinedAt,
            firstName: m.first_name || m.firstName || null,
            profilePic: m.profile_pic || m.profilePic || null,
          })),
        } as JoinGroupResponse;
      }),
      catchError(this.handleError)
    );
  }

  leaveGroup(groupId: string): Observable<{ success: boolean }> {
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) => this._http.delete<{ success: boolean }>(`${this.BASE_URL}/groups/${groupId}/leave`, { headers })),
      catchError(this.handleError)
    );
  }

  createGroup(name: string, description: string, type: 'public' | 'private'): Observable<Group> {
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) =>
        this._http.post<Group>(`${this.BASE_URL}/groups`, { name, description, type }, { headers })
      ),
      catchError(this.handleError)
    );
  }

  getFeed(groupId?: string, label?: string, activityType?: string, limit = 20, offset = 0): Observable<FeedResponse> {
    let url = `${this.BASE_URL}/feed?limit=${limit}&offset=${offset}`;
    if (groupId) {
      url += `&groupId=${groupId}`;
    }
    if (label) {
      url += `&label=${encodeURIComponent(label)}`;
    }
    if (activityType) {
      url += `&activityType=${activityType}`;
    }
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) => this._http.get<any>(url, { headers })),
      map((response: any) => {
        return {
          activities: (response.activities || []).map((a: any) => ({
            id: a.id,
            userId: a.user_id || a.userId,
            activityType: a.activity_type || a.activityType,
            source: a.source,
            sourceId: a.source_id || a.sourceId,
            marketId: a.market_id || a.marketId,
            tokenId: a.token_id || a.tokenId,
            outcome: a.outcome,
            action: a.action,
            amount: a.amount,
            price: a.price,
            pnl: a.pnl,
            visibility: a.visibility,
            sharedGroups: a.shared_groups || a.sharedGroups,
            metadata: a.metadata ? {
              marketTitle: a.metadata.market_title || a.metadata.marketTitle,
              marketDescription: a.metadata.market_description || a.metadata.marketDescription,
              tokenSymbol: a.metadata.token_symbol || a.metadata.tokenSymbol,
              imageUrl: a.metadata.image_url || a.metadata.imageUrl,
              conditionId: a.metadata.condition_id || a.metadata.conditionId,
              outcomePrice: a.metadata.outcome_price !== undefined ? a.metadata.outcome_price : (a.metadata.outcomePrice !== undefined ? a.metadata.outcomePrice : undefined),
              valueInUSD: a.metadata.value_in_usd !== undefined ? a.metadata.value_in_usd : (a.metadata.valueInUSD !== undefined ? a.metadata.valueInUSD : undefined),
              slug: a.metadata.slug,
              labels: Array.isArray(a.metadata.labels) ? a.metadata.labels : (a.metadata.labels ? [a.metadata.labels] : undefined),
            } : undefined,
            createdAt: a.created_at || a.createdAt,
            userFirstName: a.user_first_name || a.userFirstName || null, // Map user first name
          })),
          total: response.total,
          hasMore: response.has_more || response.hasMore,
        } as FeedResponse;
      }),
      catchError(this.handleError)
    );
  }

  getUserGroups(): Observable<GroupsResponse> {
    // Get groups user is a member of
    return from(this.getAuthHeaders()).pipe(
      switchMap((headers) => this._http.get<GroupsResponse>(`${this.BASE_URL}/groups/my-groups`, { headers })),
      catchError(this.handleError)
    );
  }
}

