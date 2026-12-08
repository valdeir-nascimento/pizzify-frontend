import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
    selector: 'pz-card',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { '[class.pz-card--interactive]': 'interactive()' },
    templateUrl: './pz-card.html',
    styleUrl: './pz-card.scss',
})
export class PzCard {
    readonly interactive = input(false);
}
