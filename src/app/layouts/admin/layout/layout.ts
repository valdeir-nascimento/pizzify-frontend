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

    // Rótulo do papel exibido na marca da barra lateral (maior privilégio primeiro).
    readonly roleTag = computed<string>(() => {
        if (this.session.hasRole(Role.ADMINISTRADOR)) {
            return 'Administrador';
        }
        if (this.session.hasRole(Role.GERENTE)) {
            return 'Gerente';
        }
        if (this.session.hasRole(Role.ATENDENTE)) {
            return 'Atendente';
        }
        return 'Equipe';
    });

    // Navegação ciente do papel: gestão (clientes/cardápio/pedidos) p/ a equipe; "Contas" só p/ ADMIN.
    readonly nav = computed<readonly PzNavItem[]>(() => {
        const items: PzNavItem[] = [{ label: 'Visão geral', path: '/admin', exact: true }];
        if (this.session.hasAnyRole([Role.ATENDENTE, Role.GERENTE, Role.ADMINISTRADOR])) {
            items.push(
                { label: 'Clientes', path: '/admin/clientes' },
                { label: 'Cardápio', path: '/admin/cardapio' },
                { label: 'Pedidos', path: '/admin/pedidos' },
            );
        }
        if (this.session.hasAnyRole([Role.COZINHA, Role.GERENTE, Role.ADMINISTRADOR])) {
            items.push(
                { label: 'Cozinha', path: '/admin/cozinha' },
                { label: 'Estoque', path: '/admin/estoque' },
            );
        }
        if (this.session.hasRole(Role.ADMINISTRADOR)) {
            items.push({ label: 'Contas', path: '/admin/contas' });
        }
        return items;
    });
}
