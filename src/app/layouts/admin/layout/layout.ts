import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PzAppShell } from '@shared/ui/app-shell/pz-app-shell';
import { PzNavItem } from '@shared/ui/nav/pz-nav';

@Component({
    selector: 'pz-admin-layout',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet, PzAppShell],
    templateUrl: './layout.html',
})
export class AdminLayout {
    readonly nav: readonly PzNavItem[] = [{ label: 'Visão geral', path: '/admin', exact: true }];
}
