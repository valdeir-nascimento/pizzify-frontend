import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PzButton } from '../button/pz-button';

/** Superfície de "acesso não autorizado": o portador está autenticado, mas sem o papel exigido. */
@Component({
    selector: 'pz-not-authorized',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzButton],
    templateUrl: './not-authorized.html',
    styleUrl: './not-authorized.scss',
})
export class NotAuthorized {}
