import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PzAppShell } from '@shared/ui/app-shell/pz-app-shell';
import { PzNavItem } from '@shared/ui/nav/pz-nav';

@Component({
    selector: 'pz-cliente-layout',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet, PzAppShell],
    templateUrl: './layout.html',
})
export class ClienteLayout {
    readonly nav: readonly PzNavItem[] = [
        { label: 'Início', path: '/', exact: true },
        { label: 'Exemplo', path: '/exemplo' },
        { label: 'UI Kit', path: '/ui-kit' },
    ];
}
