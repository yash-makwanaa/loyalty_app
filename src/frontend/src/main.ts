import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import * as Sentry from '@sentry/angular';
import { environment } from './environments/environment';
declare global {
  interface Window {
    recaptchaVerifier?: any;
  }
}

Sentry.init({
  dsn: 'https://f9cdf9595062d0e4c11813530605ea3d@o4509683586433024.ingest.de.sentry.io/4509683591872592',
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true,
  integrations: [Sentry.browserTracingIntegration()],
  // Tracing
  tracesSampleRate: 1.0, //  Capture 100% of the transactions
  // Set 'tracePropagationTargets' to control for which URLs distributed tracing should be enabled
  // tracePropagationTargets: [environment.baseUrl],
});

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
