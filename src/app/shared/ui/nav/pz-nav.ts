import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface PzNavItem {
    readonly label: string;
    readonly path: string;
    readonly exact?: boolean;
}

@Component({
    selector: 'pz-nav',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './pz-nav.html',
    styleUrl: './pz-nav.scss',
})
export class PzNav {
    readonly items = input.required<readonly PzNavItem[]>();
    readonly open = signal(false);

    toggle(): void {
        this.open.update((v) => !v);
    }

    close(): void {
        this.open.set(false);
    }
}
