import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzCard } from '@shared/ui/card/pz-card';

@Component({
    selector: 'pz-cliente-home',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzButton, PzCard],
    templateUrl: './home.html',
    styleUrl: './home.scss',
})
export class ClienteHome {}
