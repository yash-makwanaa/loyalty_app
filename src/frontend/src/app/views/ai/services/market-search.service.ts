import { HttpBackend, HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface MarketSearchEvent {
  id: string;
  ticker: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  resolutionSource: string;
  startDate: string;
  creationDate: string;
  endDate: string;
  image: string;
  icon: string;
  active: boolean;
  closed: boolean;
  archived: boolean;
  new: boolean;
  featured: boolean;
  restricted: boolean;
  liquidity: number;
  volume: number;
  openInterest: number;
  sortBy: string;
  category: string;
  subcategory: string;
  isTemplate: boolean;
  templateVariables: string;
  published_at: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  commentsEnabled: boolean;
  competitive: number;
  volume24hr: number;
  volume1wk: number;
  volume1mo: number;
  volume1yr: number;
  featuredImage: string;
  disqusThread: string;
  parentEvent: string;
  enableOrderBook: boolean;
  liquidityAmm: number;
  liquidityClob: number;
  negRisk: boolean;
  negRiskMarketID: string;
  negRiskFeeBips: number;
  commentCount: number;
  markets: MarketSearchMarket[];
  series: any[];
  categories: any[];
  collections: any[];
  tags: any[];
  cyom: boolean;
  closedTime: string;
  showAllOutcomes: boolean;
  showMarketImages: boolean;
  automaticallyResolved: boolean;
  enableNegRisk: boolean;
  automaticallyActive: boolean;
  eventDate: string;
  startTime: string;
  eventWeek: number;
  seriesSlug: string;
  score: string;
  elapsed: string;
  period: string;
  live: boolean;
  ended: boolean;
  finishedTimestamp: string;
  gmpChartMode: string;
  eventCreators: any[];
  tweetCount: number;
  chats: any[];
  featuredOrder: number;
  estimateValue: boolean;
  cantEstimate: boolean;
  estimatedValue: string;
  templates: any[];
  spreadsMainLine: number;
  totalsMainLine: number;
  carouselMap: string;
  pendingDeployment: boolean;
  deploying: boolean;
  deployingTimestamp: string;
  scheduledDeploymentTimestamp: string;
  gameStatus: string;
}

export interface MarketSearchMarket {
  id: string;
  question: string;
  conditionId: string;
  slug: string;
  twitterCardImage: string;
  resolutionSource: string;
  endDate: string;
  category: string;
  ammType: string;
  liquidity: string;
  sponsorName: string;
  sponsorImage: string;
  startDate: string;
  xAxisValue: string;
  yAxisValue: string;
  denominationToken: string;
  fee: string;
  image: string;
  icon: string;
  lowerBound: string;
  upperBound: string;
  description: string;
  outcomes: string;
  outcomePrices: string;
  volume: string;
  active: boolean;
  marketType: string;
  formatType: string;
  lowerBoundDate: string;
  upperBoundDate: string;
  closed: boolean;
  marketMakerAddress: string;
  createdBy: number;
  updatedBy: number;
  createdAt: string;
  updatedAt: string;
  closedTime: string;
  wideFormat: boolean;
  new: boolean;
  mailchimpTag: string;
  featured: boolean;
  archived: boolean;
  resolvedBy: string;
  restricted: boolean;
  marketGroup: number;
  groupItemTitle: string;
  groupItemThreshold: string;
  questionID: string;
  umaEndDate: string;
  enableOrderBook: boolean;
  orderPriceMinTickSize: number;
  orderMinSize: number;
  umaResolutionStatus: string;
  curationOrder: number;
  volumeNum: number;
  liquidityNum: number;
  endDateIso: string;
  startDateIso: string;
  umaEndDateIso: string;
  hasReviewedDates: boolean;
  readyForCron: boolean;
  commentsEnabled: boolean;
  volume24hr: number;
  volume1wk: number;
  volume1mo: number;
  volume1yr: number;
  gameStartTime: string;
  secondsDelay: number;
  clobTokenIds: string;
  disqusThread: string;
  shortOutcomes: string;
  teamAID: string;
  teamBID: string;
  umaBond: string;
  umaReward: string;
  fpmmLive: boolean;
  volume24hrAmm: number;
  volume1wkAmm: number;
  volume1moAmm: number;
  volume1yrAmm: number;
  volume24hrClob: number;
  volume1wkClob: number;
  volume1moClob: number;
  volume1yrClob: number;
  volumeAmm: number;
  volumeClob: number;
  liquidityAmm: number;
  liquidityClob: number;
  makerBaseFee: number;
  takerBaseFee: number;
  customLiveness: number;
  acceptingOrders: boolean;
  notificationsEnabled: boolean;
  score: number;
  events: any[];
  categories: any[];
  tags: any[];
  creator: string;
  ready: boolean;
  funded: boolean;
  pastSlugs: string;
  readyTimestamp: string;
  fundedTimestamp: string;
  acceptingOrdersTimestamp: string;
  competitive: number;
  rewardsMinSize: number;
  rewardsMaxSpread: number;
  spread: number;
  automaticallyResolved: boolean;
  oneDayPriceChange: number;
  oneHourPriceChange: number;
  oneWeekPriceChange: number;
  oneMonthPriceChange: number;
  oneYearPriceChange: number;
  lastTradePrice: number;
  bestBid: number;
  bestAsk: number;
  automaticallyActive: boolean;
  clearBookOnStart: boolean;
  chartColor: string;
  seriesColor: string;
  showGmpSeries: boolean;
  showGmpOutcome: boolean;
  manualActivation: boolean;
  negRiskOther: boolean;
  gameId: string;
  groupItemRange: string;
  sportsMarketType: string;
  line: number;
  umaResolutionStatuses: string;
  pendingDeployment: boolean;
  deploying: boolean;
  deployingTimestamp: string;
  scheduledDeploymentTimestamp: string;
  rfqEnabled: boolean;
  eventStartTime: string;
}

export interface MarketSearchResponse {
  events: MarketSearchEvent[];
  tags: any[];
  profiles: any[];
  pagination: {
    hasMore: boolean;
    totalResults: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class MarketSearchService {
  private _http: HttpClient;
  
  constructor(private httpBackend: HttpBackend) {
    this._http = new HttpClient(httpBackend);
  }

  searchMarkets(
    query: string,
    opts?: {
      keepClosedMarkets?: number; // 0 => exclude closed, 1 => include
      eventsStatus?: string;
      limitPerType?: number;
      page?: number;
      sort?: string;
      ascending?: boolean;
      optimized?: boolean;
    }
  ): Observable<MarketSearchResponse> {
    const url = `${environment.polyMarketUrl}/public-search`;
    let params = new HttpParams().set('q', query);
    // Default: exclude closed markets (keep_closed_markets=0)
    const keepClosed = opts?.keepClosedMarkets ?? 0;
    params = params.set('keep_closed_markets', String(keepClosed));
    if (opts?.eventsStatus) params = params.set('events_status', opts.eventsStatus);
    if (opts?.limitPerType != null) params = params.set('limit_per_type', String(opts.limitPerType));
    if (opts?.page != null) params = params.set('page', String(opts.page));
    if (opts?.sort) params = params.set('sort', opts.sort);
    if (opts?.ascending != null) params = params.set('ascending', String(opts.ascending));
    if (opts?.optimized != null) params = params.set('optimized', String(opts.optimized));

    return this._http.get<MarketSearchResponse>(url, { params });
  }

  getEventById(eventId: string): Observable<MarketSearchEvent> {
    const url = `${environment.polyMarketUrl}/events/${eventId}`;
    return this._http.get<MarketSearchEvent>(url);
  }

  getMarketById(marketId: string): Observable<MarketSearchMarket> {
    const url = `${environment.polyMarketUrl}/markets/${marketId}`;
    return this._http.get<MarketSearchMarket>(url);
  }
}
