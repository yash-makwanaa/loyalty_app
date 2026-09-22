import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { APP_INITIALIZER, ApplicationConfig, ErrorHandler, importProvidersFrom, isDevMode } from '@angular/core';
import {
  getAnalytics,
  provideAnalytics,
  ScreenTrackingService,
  UserTrackingService,
} from '@angular/fire/analytics';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { MAT_BOTTOM_SHEET_DEFAULT_OPTIONS } from '@angular/material/bottom-sheet';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { environment } from 'src/environments/environment';
import { routes } from './app.routes';
import { clearStateMetaReducer } from './core/+state/clear-state.reducer';
import { HydrationEffects } from './core/+state/hydration.effect';
import { hydrationMetaReducer } from './core/+state/hydration.reducer';
import { AddTokenInterceptor } from './core/intercepter/add-token.interceptor';
import { LoaderInterceptor } from './core/intercepter/loader.interceptor';
import { ChatHandler, ChatInjectToken } from './core/services/chat-handler.service';
import {
  QuestInjectToken,
  QuestMessageHandler,
} from './views/quests/services/quest-message-handler.service';
import {
  WhaleTxHandler,
  WhaleTxInjectToken,
} from './views/ai/services/whale-alerts-handler.service';
import * as Sentry from "@sentry/angular";
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideNativeDateAdapter(),
    importProvidersFrom(BrowserAnimationsModule),
    provideStore(
      {},
      {
        metaReducers: [hydrationMetaReducer, clearStateMetaReducer],
      },
    ),
    provideEffects([HydrationEffects]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: !isDevMode(),
      connectInZone: true,
    }),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AddTokenInterceptor,
      multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: LoaderInterceptor,
      multi: true,
    },
    {
      provide: QuestInjectToken,
      useClass: QuestMessageHandler,
    },
    {
      provide: ChatInjectToken,
      useClass: ChatHandler,
    },
    {
      provide: WhaleTxInjectToken,
      useClass: WhaleTxHandler,
    },
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideAnalytics(() => getAnalytics()),
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
      useValue: { duration: 2500 },
    },
    {
      provide: MAT_BOTTOM_SHEET_DEFAULT_OPTIONS,
      useValue: { hasBackdrop: true },
    },

    {
      provide: ErrorHandler,
      useValue: Sentry.createErrorHandler(),
    },
    {
      provide: Sentry.TraceService,
      deps: [Router],
    },
    {
      provide: APP_INITIALIZER,
      useFactory: () => () => {},
      deps: [Sentry.TraceService],
      multi: true,
    },
    ScreenTrackingService,
    UserTrackingService,
  ],
};
