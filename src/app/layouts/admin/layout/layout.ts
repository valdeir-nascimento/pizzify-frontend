import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Role } from '@core/auth/role';
import { SessionStore } from '@core/auth/session-store';
import { PzAppShell } from '@shared/ui/app-shell/pz-app-shell';
import { PzNavItem } from '@shared/ui/nav/pz-nav';

@Component({
    selector: 'pz-admin-layout',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet, PzAppShell],
    templateUrl: './layout.html',
})
export class AdminLayout {
    private readonly session = inject(SessionStore);

    // Navegação ciente do papel: "Contas" só aparece para o ADMINISTRADOR.
    readonly nav = computed<readonly PzNavItem[]>(() => {
        const items: PzNavItem[] = [{ label: 'Visão geral', path: '/admin', exact: true }];
        if (this.session.hasRole(Role.ADMINISTRADOR)) {
            items.push({ label: 'Contas', path: '/admin/contas' });
        }
        return items;
    });
}
