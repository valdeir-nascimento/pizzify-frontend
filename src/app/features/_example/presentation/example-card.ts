import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PzCard } from '@shared/ui/card/pz-card';
import { ExampleView } from '../application/common/example-view';

/** Componente de apresentação puro (dumb): só exibe o exemplo recebido. */
@Component({
    selector: 'pz-example-card',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzCard],
    templateUrl: './example-card.html',
})
export class ExampleCard {
    readonly example = input.required<ExampleView>();
}
