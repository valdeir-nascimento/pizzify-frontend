import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PzCard } from '@shared/ui/card/pz-card';

@Component({
    selector: 'pz-entregador-home',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzCard],
    templateUrl: './home.html',
    styleUrl: './home.scss',
})
export class EntregadorHome {}
