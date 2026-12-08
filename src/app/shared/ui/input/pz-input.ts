import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

let uniqueId = 0;

@Component({
    selector: 'pz-input',
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './pz-input.html',
    styleUrl: './pz-input.scss',
})
export class PzInput {
    readonly label = input<string>('');
    readonly hint = input<string>('');
    readonly error = input<string>('');
    readonly type = input<string>('text');
    readonly placeholder = input<string>('');
    readonly required = input(false);
    readonly autoComplete = input<string | null>(null);
    readonly value = model<string>('');

    private readonly instanceId = ++uniqueId;
    readonly inputId = `pz-input-${this.instanceId}`;
    readonly hintId = `pz-input-hint-${this.instanceId}`;
    readonly errorId = `pz-input-error-${this.instanceId}`;

    readonly hasError = computed(() => this.error().length > 0);
    readonly describedBy = computed(() => {
        if (this.hasError()) {
            return this.errorId;
        }
        return this.hint() ? this.hintId : null;
    });

    onInput(event: Event): void {
        this.value.set((event.target as HTMLInputElement).value);
    }
}
