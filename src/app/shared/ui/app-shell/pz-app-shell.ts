import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LoadingService } from '@core/http/loading-service';
import { SessionStore } from '@core/auth/session-store';
import { ACCESS_ROUTE } from '@core/auth/auth-routes';
import { PzNav, PzNavItem } from '../nav/pz-nav';
import { PzToast } from '../toast/pz-toast';
import { ThemeService } from '../theme/theme-service';

/**
 * Cromo comum das superfícies: cabeçalho (marca + navegação + alternância de tema),
 * barra de carregamento global, área de conteúdo projetada e pilha de toasts.
 * Reflete a sessão (portador atual + sair) e preserva o tema entre superfícies.
 */
@Component({
    selector: 'pz-app-shell',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, RouterLinkActive, PzNav, PzToast],
    templateUrl: './pz-app-shell.html',
    styleUrl: './pz-app-shell.scss',
})
export class PzAppShell {
    readonly brand = input('Pizzify');
    readonly homePath = input('/');
    readonly navItems = input.required<readonly PzNavItem[]>();
    /** 'top' = cabeçalho horizontal (cliente/entregador); 'side' = barra lateral (painel). */
    readonly layout = input<'top' | 'side'>('top');
    /** Rótulo opcional do papel exibido na marca da barra lateral. */
    readonly roleTag = input('');

    readonly loading = inject(LoadingService);
    readonly theme = inject(ThemeService);
    readonly session = inject(SessionStore);
    private readonly router = inject(Router);

    logout(): void {
        this.session.clear();
        void this.router.navigate([ACCESS_ROUTE]);
    }
}
