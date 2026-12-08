import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { SessionStore } from './session-store';
import { Role } from './role';
import { ACCESS_ROUTE, HOME_ROUTE } from './auth-routes';

/**
 * Guard funcional por papel (coarse, espelha a autorização da 013):
 * - sem sessão → encaminha ao acesso;
 * - sessão sem papel exigido → volta à superfície do cliente;
 * - caso contrário, libera.
 */
export function requireRoles(...roles: readonly Role[]): CanActivateFn {
    return (): boolean | UrlTree => {
        const session = inject(SessionStore);
        const router = inject(Router);

        if (!session.isAuthenticated()) {
            return router.createUrlTree([ACCESS_ROUTE]);
        }
        if (session.hasAnyRole(roles)) {
            return true;
        }
        return router.createUrlTree([HOME_ROUTE]);
    };
}
