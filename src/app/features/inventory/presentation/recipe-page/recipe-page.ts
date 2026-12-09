import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PzButton } from '@shared/ui/button/pz-button';
import { ProductOptionView, StockItemView } from '../../application/common/views';
import { ListStockItemsQuery } from '../../application/list-stock-items/list-stock-items.query';
import { ListStockItemsUseCase } from '../../application/list-stock-items/list-stock-items.use-case';
import { ListAvailableProductsUseCase } from '../../application/list-available-products/list-available-products.use-case';
import { GetRecipeQuery } from '../../application/get-recipe/get-recipe.query';
import { GetRecipeUseCase } from '../../application/get-recipe/get-recipe.use-case';
import { DefineRecipeCommand, RecipeLineDraft } from '../../application/define-recipe/define-recipe.command';
import { DefineRecipeUseCase } from '../../application/define-recipe/define-recipe.use-case';
import { unitAbbrev } from '../inventory-labels';

interface LineForm {
    stockItemId: string;
    quantityPerUnit: string;
}

@Component({
    selector: 'pz-recipe-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzButton, RouterLink],
    templateUrl: './recipe-page.html',
    styleUrl: './recipe-page.scss',
})
export class RecipePage implements OnInit {
    private readonly listProducts = inject(ListAvailableProductsUseCase);
    private readonly listStockItems = inject(ListStockItemsUseCase);
    private readonly getRecipe = inject(GetRecipeUseCase);
    private readonly defineRecipe = inject(DefineRecipeUseCase);

    readonly unitAbbrev = unitAbbrev;

    readonly products = signal<readonly ProductOptionView[]>([]);
    readonly stockItems = signal<readonly StockItemView[]>([]);
    readonly selectedProductId = signal('');
    readonly lines = signal<readonly LineForm[]>([]);
    readonly recipeLoaded = signal(false);
    readonly hasRecipe = signal(false);

    readonly loading = signal(false);
    readonly saving = signal(false);
    readonly generalError = signal('');
    readonly formError = signal('');
    readonly savedNotice = signal('');

    readonly canAddLine = computed(() => this.stockItems().length > 0);

    ngOnInit(): void {
        void this.init();
    }

    private async init(): Promise<void> {
        this.loading.set(true);
        const [productsResult, itemsResult] = await Promise.all([
            this.listProducts.execute(),
            this.listStockItems.execute(ListStockItemsQuery.of({ status: undefined, size: 100 })),
        ]);
        this.loading.set(false);
        productsResult.fold(
            (products) => this.products.set(products),
            (notification) =>
                this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível carregar os produtos.'),
        );
        itemsResult.fold(
            (page) => this.stockItems.set(page.content),
            () => this.stockItems.set([]),
        );
    }

    async onProductChange(event: Event): Promise<void> {
        const productId = (event.target as HTMLSelectElement).value;
        this.selectedProductId.set(productId);
        this.savedNotice.set('');
        this.formError.set('');
        this.recipeLoaded.set(false);
        this.lines.set([]);
        this.hasRecipe.set(false);
        if (!productId) {
            return;
        }
        const result = await this.getRecipe.execute(GetRecipeQuery.of(productId));
        result.fold(
            (recipe) => {
                this.recipeLoaded.set(true);
                if (recipe) {
                    this.hasRecipe.set(true);
                    this.lines.set(
                        recipe.items.map((i) => ({ stockItemId: i.stockItemId, quantityPerUnit: String(i.quantityPerUnit) })),
                    );
                }
            },
            (notification) =>
                this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível carregar a ficha.'),
        );
    }

    addLine(): void {
        this.lines.update((list) => [...list, { stockItemId: '', quantityPerUnit: '' }]);
    }

    removeLine(index: number): void {
        this.lines.update((list) => list.filter((_, i) => i !== index));
    }

    updateLineItem(index: number, event: Event): void {
        const value = (event.target as HTMLSelectElement).value;
        this.lines.update((list) => list.map((line, i) => (i === index ? { ...line, stockItemId: value } : line)));
    }

    updateLineQty(index: number, event: Event): void {
        const value = (event.target as HTMLInputElement).value;
        this.lines.update((list) => list.map((line, i) => (i === index ? { ...line, quantityPerUnit: value } : line)));
    }

    async save(): Promise<void> {
        if (!this.selectedProductId()) {
            this.formError.set('Selecione um produto.');
            return;
        }
        this.saving.set(true);
        this.formError.set('');
        this.savedNotice.set('');
        const items: RecipeLineDraft[] = this.lines().map((line) => ({
            stockItemId: line.stockItemId,
            quantityPerUnit: line.quantityPerUnit,
        }));
        const result = await this.defineRecipe.execute(
            DefineRecipeCommand.of({ productId: this.selectedProductId(), items }),
        );
        this.saving.set(false);
        result.fold(
            () => {
                this.hasRecipe.set(true);
                this.savedNotice.set('Ficha técnica salva.');
            },
            (notification) =>
                this.formError.set(notification.errors[0]?.message ?? 'Não foi possível salvar a ficha.'),
        );
    }
}
