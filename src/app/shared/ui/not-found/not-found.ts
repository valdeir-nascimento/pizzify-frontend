import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PzButton } from '../button/pz-button';

@Component({
    selector: 'pz-not-found',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzButton],
    templateUrl: './not-found.html',
    styleUrl: './not-found.scss',
})
export class NotFound {}
