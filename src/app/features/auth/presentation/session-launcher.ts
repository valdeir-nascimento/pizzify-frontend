import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Principal } from '@core/auth/principal';
import { Role, STAFF_ROLES } from '@core/auth/role';
import { SessionStore } from '@core/auth/session-store';
import { SessionView } from '../application/common/views';
import { RoleBridge } from './role-bridge';

@Injectable()
export class SessionLauncher {
    private readonly session = inject(SessionStore);
    private readonly router = inject(Router);

    launch(view: SessionView, returnUrl?: string | null): void {
        const roles = RoleBridge.toCoreRoles(view.roles);
        const principal: Principal = {
            subject: view.subject,
            roles,
            displayName: view.subject,
        };
        this.session.start(view.accessToken, principal);
        void this.router.navigateByUrl(this.destination(roles, returnUrl));
    }

    private destination(roles: readonly Role[], returnUrl?: string | null): string {
        if (returnUrl && this.isCompatible(returnUrl, roles)) {
            return returnUrl;
        }
        if (roles.some((role) => STAFF_ROLES.includes(role))) {
            return '/admin';
        }
        if (roles.includes(Role.ENTREGADOR)) {
            return '/entregador';
        }
        return '/';
    }

    private isCompatible(returnUrl: string, roles: readonly Role[]): boolean {
        if (returnUrl.startsWith('/admin')) {
            return roles.some((role) => STAFF_ROLES.includes(role));
        }
        if (returnUrl.startsWith('/entregador')) {
            return roles.includes(Role.ENTREGADOR);
        }
        return true;
    }
}
