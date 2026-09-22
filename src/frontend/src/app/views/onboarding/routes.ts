import { Routes } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { CreateAccountComponent } from './components/page/create-account/create-account.component';
import { JoinGroupComponent } from './components/page/join-group/join-group.component';
import { JoinExistingGroupComponent } from './components/page/join-existing-group/join-existing-group.component';
import { YouAreInComponent } from './components/page/you-are-in/you-are-in.component';
import { LoginComponent } from './components/page/login/login.component';
import { NotificationComponent } from './components/page/notification/notification.component';
import { SplashComponent } from './components/page/splash/splash.component';
import { VerifyOtpComponent } from './components/page/verify-otp/verify-otp.component';
import { OnboardingComponent } from './onboarding.component';
import { tokenFeature } from './state/token.reducer';
import { UserEffects } from './state/user.effects';
import { userFeature } from './state/user.reducer';

export const ONBOARDING_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState(userFeature), provideState(tokenFeature), provideEffects(UserEffects)],
    component: OnboardingComponent,
    children: [
      {
        path: '',
        component: SplashComponent,
      },
      {
        path: 'login',
        component: LoginComponent,
      },
      {
        path: 'verify-otp',
        component: VerifyOtpComponent,
      },
      {
        path: 'create-account',
        component: CreateAccountComponent,
      },
      {
        path: 'join-group',
        component: JoinGroupComponent,
      },
      {
        path: 'join-existing-group',
        component: JoinExistingGroupComponent,
      },
      {
        path: 'you-are-in',
        component: YouAreInComponent,
      },
      {
        path: 'notification',
        component: NotificationComponent,
      },
    ],
  },
];
