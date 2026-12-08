import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SessionStore } from '../auth/session-store';
import { ACCESS_ROUTE, NOT_AUTHORIZED_ROUTE, RETURN_URL_PARAM } from '../auth/auth-routes';
import { PUBLIC_REQUEST } from './http-context';

/**
 * Traduz as respostas de acesso do backend em navegação:
 * - 401 (não autenticado / token expirado/adulterado) em rota protegida: limpa a sessão e
 *   leva ao acesso preservando o destino atual (returnUrl). Requisições públicas (login/
 *   registro) são ignoradas aqui — o formulário trata o erro.
 * - 403 (autenticado, sem papel): leva à superfície "não autorizado" SEM encerrar a sessão.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const session = inject(SessionStore);
    const router = inject(Router);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            const isPublic = req.context.get(PUBLIC_REQUEST);
            if (error.status === 401 && !isPublic) {
                session.clear();
                void router.navigate([ACCESS_ROUTE], {
                    queryParams: { [RETURN_URL_PARAM]: router.url },
                });
            } else if (error.status === 403) {
                void router.navigate([NOT_AUTHORIZED_ROUTE]);
            }
            return throwError(() => error);
        }),
    );
};
