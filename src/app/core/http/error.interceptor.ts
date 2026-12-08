import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SessionStore } from '../auth/session-store';
import { ACCESS_ROUTE } from '../auth/auth-routes';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const session = inject(SessionStore);
    const router = inject(Router);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
                session.clear();
                void router.navigate([ACCESS_ROUTE]);
            }
            return throwError(() => error);
        }),
    );
};
