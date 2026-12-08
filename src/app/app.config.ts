import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { provideAppConfig } from '@core/config/provide-app-config';
import { authInterceptor } from '@core/http/auth.interceptor';
import { errorInterceptor } from '@core/http/error.interceptor';
import { loadingInterceptor } from '@core/http/loading.interceptor';
import { GlobalErrorHandler } from '@core/error/global-error-handler';
import { provideAppI18n } from '@core/i18n/provide-i18n';

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideAppConfig(),
        provideAppI18n(),
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(
            withInterceptors([authInterceptor, errorInterceptor, loadingInterceptor]),
        ),
        { provide: ErrorHandler, useClass: GlobalErrorHandler },
    ],
};
