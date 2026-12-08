import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
    selector: 'pz-stat-card',
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './pz-stat-card.html',
    styleUrl: './pz-stat-card.scss',
})
export class PzStatCard {
    readonly label = input.required<string>();
    readonly value = input.required<string | number>();
    readonly delta = input<number | null>(null);
    readonly hint = input<string>('');
    readonly inverse = input(false);

    readonly tone = computed<'up' | 'down' | 'flat'>(() => {
        const d = this.delta();
        if (d === null || d === 0) {
            return 'flat';
        }
        const positive = d > 0;
        const good = this.inverse() ? !positive : positive;
        return good ? 'up' : 'down';
    });
}
