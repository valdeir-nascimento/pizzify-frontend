import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { PzButton } from '../button/pz-button';
import { PzInput } from '../input/pz-input';
import { PzCard } from '../card/pz-card';
import { PzPanel } from '../card/pz-panel';
import { PzStatCard } from '../stat-card/pz-stat-card';
import { PzNav, PzNavItem } from '../nav/pz-nav';
import { ThemeService } from '../theme/theme-service';
import { ToastService } from '../toast/toast-service';

@Component({
    selector: 'pz-ui-kit-catalog',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzButton, PzInput, PzCard, PzPanel, PzStatCard, PzNav],
    templateUrl: './ui-kit-catalog.html',
    styleUrl: './ui-kit-catalog.scss',
})
export class UiKitCatalog {
    readonly theme = inject(ThemeService);
    readonly toast = inject(ToastService);

    readonly nome = signal('');
    readonly email = signal('');

    readonly navItems: readonly PzNavItem[] = [
        { label: 'Início', path: '/', exact: true },
        { label: 'Exemplo', path: '/exemplo' },
        { label: 'UI Kit', path: '/ui-kit' },
    ];
}
