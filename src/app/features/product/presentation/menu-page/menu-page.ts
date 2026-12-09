import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartStore } from '@core/cart/cart-store';
import { MenuView, MenuSectionView, ProductView } from '../../application/common/views';
import { LoadMenuUseCase } from '../../application/load-menu/load-menu.use-case';

@Component({
    selector: 'pz-menu-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    templateUrl: './menu-page.html',
    styleUrl: './menu-page.scss',
})
export class MenuPage implements OnInit {
    private readonly loadMenu = inject(LoadMenuUseCase);
    private readonly cart = inject(CartStore);

    private readonly brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

    readonly menu = signal<MenuView | null>(null);
    readonly loading = signal(false);
    readonly error = signal('');
    readonly addedNotice = signal('');
    readonly selectedCategoryId = signal<string>('all');
    readonly cartCount = this.cart.count;
    readonly cartTotalLabel = computed(() => this.brl.format(this.cart.total()));

    readonly isEmpty = computed(() => {
        const menu = this.menu();
        return menu !== null && menu.sections.length === 0;
    });

    readonly visibleSections = computed<readonly MenuSectionView[]>(() => {
        const menu = this.menu();
        if (!menu) {
            return [];
        }
        const selected = this.selectedCategoryId();
        return selected === 'all'
            ? menu.sections
            : menu.sections.filter((section) => section.category.id === selected);
    });

    selectCategory(id: string): void {
        this.selectedCategoryId.set(id);
    }

    ngOnInit(): void {
        void this.load();
    }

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
