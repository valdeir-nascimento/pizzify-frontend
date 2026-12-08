import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { SessionStore } from '../auth/session-store';
import { PUBLIC_REQUEST } from './http-context';

/**
 * Anexa `Authorization: Bearer <token>` quando há sessão ativa e a requisição não é pública.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const session = inject(SessionStore);
    const token = session.token();

    if (token && !req.context.get(PUBLIC_REQUEST)) {
        return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
    }
    return next(req);
};
