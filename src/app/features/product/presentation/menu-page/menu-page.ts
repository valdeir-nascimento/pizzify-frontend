import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { MenuView } from '../../application/common/views';
import { LoadMenuUseCase } from '../../application/load-menu/load-menu.use-case';

@Component({
    selector: 'pz-menu-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzPanel],
    templateUrl: './menu-page.html',
    styleUrl: './menu-page.scss',
})
export class MenuPage implements OnInit {
    private readonly loadMenu = inject(LoadMenuUseCase);

    readonly menu = signal<MenuView | null>(null);
    readonly loading = signal(false);
    readonly error = signal('');

    readonly isEmpty = computed(() => {
        const menu = this.menu();
        return menu !== null && menu.sections.length === 0;
    });

    ngOnInit(): void {
        void this.load();
    }

    private async load(): Promise<void> {
        this.loading.set(true);
        this.error.set('');
        const result = await this.loadMenu.execute();
        this.loading.set(false);
        result.fold(
            (menu) => this.menu.set(menu),
            () => this.error.set('Não foi possível carregar o cardápio. Tente novamente.'),
        );
    }
}
