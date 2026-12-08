import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
    selector: 'pz-panel',
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './pz-panel.html',
    styleUrl: './pz-panel.scss',
})
export class PzPanel {
    readonly heading = input<string>('');
}
