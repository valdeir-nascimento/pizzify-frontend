import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoadingService } from '@core/http/loading-service';
import { PzNav, PzNavItem } from '../nav/pz-nav';
import { PzToast } from '../toast/pz-toast';
import { ThemeService } from '../theme/theme-service';

/**
 * Cromo comum das superfícies: cabeçalho (marca + navegação + alternância de tema),
 * barra de carregamento global, área de conteúdo projetada e pilha de toasts.
 * Preserva o tema entre superfícies (estado global em `ThemeService`).
 */
@Component({
    selector: 'pz-app-shell',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzNav, PzToast],
    templateUrl: './pz-app-shell.html',
    styleUrl: './pz-app-shell.scss',
})
export class PzAppShell {
    readonly brand = input('Pizzify');
    readonly homePath = input('/');
    readonly navItems = input.required<readonly PzNavItem[]>();

    readonly loading = inject(LoadingService);
    readonly theme = inject(ThemeService);
}
