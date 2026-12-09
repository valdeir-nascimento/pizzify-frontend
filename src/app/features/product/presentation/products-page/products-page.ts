import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Result } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { CategoryView, ProductView } from '../../application/common/views';
import { ProductAvailability } from '../../domain/product-availability';
import { ListCategoriesQuery } from '../../application/list-categories/list-categories.query';
import { ListCategoriesUseCase } from '../../application/list-categories/list-categories.use-case';
import { ListProductsQuery } from '../../application/list-products/list-products.query';
import { ListProductsUseCase } from '../../application/list-products/list-products.use-case';
import { DeactivateProductCommand } from '../../application/deactivate-product/deactivate-product.command';
import { DeactivateProductUseCase } from '../../application/deactivate-product/deactivate-product.use-case';
import { ReactivateProductCommand } from '../../application/reactivate-product/reactivate-product.command';
import { ReactivateProductUseCase } from '../../application/reactivate-product/reactivate-product.use-case';

type AvailabilityFilter = 'ALL' | ProductAvailability;

@Component({
    selector: 'pz-products-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzPanel, PzButton],
    templateUrl: './products-page.html',
    styleUrl: './products-page.scss',
})
export class ProductsPage implements OnInit {
    private readonly listProducts = inject(ListProductsUseCase);
    private readonly listCategories = inject(ListCategoriesUseCase);
    private readonly deactivateProduct = inject(DeactivateProductUseCase);
    private readonly reactivateProduct = inject(ReactivateProductUseCase);

    readonly ProductAvailability = ProductAvailability;

    readonly products = signal<readonly ProductView[]>([]);
    readonly categories = signal<readonly CategoryView[]>([]);
    readonly loading = signal(false);
    readonly busy = signal(false);
    readonly categoryFilter = signal<string>('ALL');
    readonly availabilityFilter = signal<AvailabilityFilter>('ALL');
    readonly page = signal(0);
    readonly totalPages = signal(0);
    readonly notice = signal('');
    readonly generalError = signal('');

    readonly hasPrev = computed(() => this.page() > 0);
    readonly hasNext = computed(() => this.page() + 1 < this.totalPages());

    ngOnInit(): void {
        void this.init();
    }

    private async init(): Promise<void> {
        await this.loadCategories();
        await this.reload();
    }

    async reload(): Promise<void> {
        this.loading.set(true);
        const categoryValue = this.categoryFilter();
        const categoryId = categoryValue === 'ALL' ? undefined : categoryValue;
        const availabilityValue = this.availabilityFilter();
        const availability = availabilityValue === 'ALL' ? undefined : availabilityValue;
        const result = await this.listProducts.execute(
            ListProductsQuery.of({ categoryId, availability, page: this.page() }),
        );
        this.loading.set(false);
        result.fold(
            (pageView) => {
                this.products.set(pageView.content);
                this.totalPages.set(pageView.totalPages);
            },
            () => {
                this.products.set([]);
                this.totalPages.set(0);
            },
        );
    }

    setCategoryFilter(value: string): void {
        this.categoryFilter.set(value);
        this.page.set(0);
        void this.reload();
    }

    onCategoryChange(event: Event): void {
        this.setCategoryFilter((event.target as HTMLSelectElement).value);
    }

    setAvailabilityFilter(value: AvailabilityFilter): void {
        this.availabilityFilter.set(value);
        this.page.set(0);
        void this.reload();
    }

    prev(): void {
        if (this.hasPrev()) {
            this.page.update((p) => p - 1);
            void this.reload();
        }
    }

    next(): void {
        if (this.hasNext()) {
            this.page.update((p) => p + 1);
            void this.reload();
        }
    }

    categoryName(id: string): string {
        return this.categories().find((c) => c.id === id)?.name ?? '—';
    }

    async onDeactivate(product: ProductView): Promise<void> {
        await this.runAction(
            () => this.deactivateProduct.execute(DeactivateProductCommand.of(product.id)),
            'Produto marcado como indisponível.',
        );
    }

    async onReactivate(product: ProductView): Promise<void> {
        await this.runAction(
            () => this.reactivateProduct.execute(ReactivateProductCommand.of(product.id)),
            'Produto marcado como disponível.',
        );
    }

    private async runAction(
        action: () => Promise<Result<unknown>>,
        successNotice: string,
    ): Promise<void> {
        this.notice.set('');
        this.generalError.set('');
        this.busy.set(true);
        const result = await action();
        if (result.isSuccess()) {
            await this.reload();
            this.notice.set(successNotice);
        } else {
            this.generalError.set(
                result.notification().errors[0]?.message ?? 'Não foi possível concluir a operação.',
            );
        }
        this.busy.set(false);
    }

    private async loadCategories(): Promise<void> {
        const result = await this.listCategories.execute(ListCategoriesQuery.of({ size: 100 }));
        result.fold(
            (pageView) => this.categories.set(pageView.content),
            () => this.categories.set([]),
        );
    }
}
