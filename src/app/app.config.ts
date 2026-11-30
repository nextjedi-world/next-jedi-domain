import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';

import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { NJ_CONFIG } from './core/config';
import { provideNjAuth } from './core/auth/auth.providers';
import { authTokenInterceptor } from './core/auth/auth.interceptor';
import { mockApiInterceptor } from './core/mock/mock-api.interceptor';
import { apiErrorInterceptor, provideAnalytics } from './analytics/tracking';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      withViewTransitions(),
    ),
    { provide: NJ_CONFIG, useValue: environment },
    // Order matters: the token is added first, so the mock can check it like the real API.
    provideHttpClient(
      withFetch(),
      // apiErrorInterceptor is outermost, so a 401 that a token refresh fixes is not counted.
      withInterceptors([apiErrorInterceptor, authTokenInterceptor, mockApiInterceptor]),
    ),
    provideNjAuth(environment),
    provideAnalytics(),
  ],
};
