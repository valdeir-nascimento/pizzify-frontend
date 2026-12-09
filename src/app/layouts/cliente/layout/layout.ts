import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Role } from '@core/auth/role';
import { SessionStore } from '@core/auth/session-store';
import { PzAppShell } from '@shared/ui/app-shell/pz-app-shell';
import { PzNavItem } from '@shared/ui/nav/pz-nav';

@Component({
    selector: 'pz-cliente-layout',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet, PzAppShell],
    templateUrl: './layout.html',
})
export class ClienteLayout {
    private readonly session = inject(SessionStore);

    // Cardápio é público; carrinho, "meus pedidos" e "minha conta" só para o cliente autenticado.
    readonly nav = computed<readonly PzNavItem[]>(() => {
        const items: PzNavItem[] = [
            { label: 'Início', path: '/', exact: true },
            { label: 'Cardápio', path: '/cardapio' },
            { label: 'Exemplo', path: '/exemplo' },
            { label: 'UI Kit', path: '/ui-kit' },
        ];
        if (this.session.hasRole(Role.CLIENTE)) {
            items.push(
                { label: 'Carrinho', path: '/carrinho' },
                { label: 'Meus pedidos', path: '/meus-pedidos' },
                { label: 'Minha conta', path: '/minha-conta' },
            );
        }
        return items;
    });
}
