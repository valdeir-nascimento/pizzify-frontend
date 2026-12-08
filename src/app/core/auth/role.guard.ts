import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { SessionStore } from './session-store';
import { Role } from './role';
import { ACCESS_ROUTE, NOT_AUTHORIZED_ROUTE, RETURN_URL_PARAM } from './auth-routes';

/**
 * Guard funcional por papel (coarse, espelha a autorização da 013):
 * - sem sessão → encaminha ao acesso preservando o destino pretendido (returnUrl);
 * - sessão sem o papel exigido → superfície "não autorizado";
 * - caso contrário, libera.
 */
export function requireRoles(...roles: readonly Role[]): CanActivateFn {
    return (_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree => {
        const session = inject(SessionStore);
        const router = inject(Router);

        if (!session.isAuthenticated()) {
            return router.createUrlTree([ACCESS_ROUTE], {
                queryParams: { [RETURN_URL_PARAM]: state.url },
            });
        }
        if (session.hasAnyRole(roles)) {
            return true;
        }
        return router.createUrlTree([NOT_AUTHORIZED_ROUTE]);
    };
}
