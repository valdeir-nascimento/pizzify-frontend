import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type PzButtonVariant = 'primary' | 'outline' | 'ghost';
export type PzButtonSize = 'sm' | 'md';

@Component({
    selector: 'pz-button',
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './pz-button.html',
    styleUrl: './pz-button.scss',
})
export class PzButton {
    readonly variant = input<PzButtonVariant>('primary');
    readonly size = input<PzButtonSize>('md');
    readonly disabled = input(false);
    readonly loading = input(false);
    readonly type = input<'button' | 'submit' | 'reset'>('button');
}
