import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

import { provideHttpClient, withInterceptors } from '@angular/common/http'; //httpClient est un service Angular prêt à effectuer des appels HTTP (GET, POST, PUT, DELETE, etc.) vers n'importe quelle API.
import { provideToastr } from 'ngx-toastr';
import { provideAnimations } from '@angular/platform-browser/animations';
import { loggingInterceptor } from './common/logging.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideToastr(),
    provideAnimations(),
    provideRouter(routes),
    provideHttpClient (withInterceptors([loggingInterceptor])),
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
  ],
};
