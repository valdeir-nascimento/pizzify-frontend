import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PzAppShell } from '@shared/ui/app-shell/pz-app-shell';
import { PzNavItem } from '@shared/ui/nav/pz-nav';

@Component({
    selector: 'pz-entregador-layout',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet, PzAppShell],
    templateUrl: './layout.html',
})
export class EntregadorLayout {
    readonly nav: readonly PzNavItem[] = [
        { label: 'Minhas entregas', path: '/entregador', exact: true },
    ];
}
