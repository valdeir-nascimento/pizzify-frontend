import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartStore } from '@core/cart/cart-store';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { MenuView, ProductView } from '../../application/common/views';
import { LoadMenuUseCase } from '../../application/load-menu/load-menu.use-case';

@Component({
    selector: 'pz-menu-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzPanel, PzButton],
    templateUrl: './menu-page.html',
    styleUrl: './menu-page.scss',
})
export class MenuPage implements OnInit {
    private readonly loadMenu = inject(LoadMenuUseCase);
    private readonly cart = inject(CartStore);

    readonly menu = signal<MenuView | null>(null);
    readonly loading = signal(false);
    readonly error = signal('');
    readonly addedNotice = signal('');

    readonly cartCount = this.cart.count;

    readonly isEmpty = computed(() => {
        const menu = this.menu();
        return menu !== null && menu.sections.length === 0;
    });

    ngOnInit(): void {
        void this.load();
    }

    /** Adiciona o produto ao carrinho (seam em core; checkout vive na feature de pedidos). */
    addToCart(product: ProductView): void {
        this.cart.addItem({
            productId: product.id,
            productName: product.name,
            unitPrice: product.price.toReais(),
        });
        this.addedNotice.set(`${product.name} adicionado ao carrinho.`);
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
