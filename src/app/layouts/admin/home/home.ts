import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PzStatCard } from '@shared/ui/stat-card/pz-stat-card';

@Component({
    selector: 'pz-admin-home',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzStatCard],
    templateUrl: './home.html',
    styleUrl: './home.scss',
})
export class AdminHome {}
