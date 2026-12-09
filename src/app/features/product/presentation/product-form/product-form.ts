import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Notification } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzInput } from '@shared/ui/input/pz-input';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { NewProductInput } from '../../domain/product';
import { CategoryView } from '../../application/common/views';
import { CategoryStatus } from '../../domain/category-status';
import { ListCategoriesQuery } from '../../application/list-categories/list-categories.query';
import { ListCategoriesUseCase } from '../../application/list-categories/list-categories.use-case';
import { CreateProductCommand } from '../../application/create-product/create-product.command';
import { CreateProductUseCase } from '../../application/create-product/create-product.use-case';
import { GetProductQuery } from '../../application/get-product/get-product.query';
import { GetProductUseCase } from '../../application/get-product/get-product.use-case';
import { UpdateProductCommand } from '../../application/update-product/update-product.command';
import { UpdateProductUseCase } from '../../application/update-product/update-product.use-case';

@Component({
    selector: 'pz-product-form',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzInput, PzButton, PzPanel],
    templateUrl: './product-form.html',
    styleUrl: './product-form.scss',
})
export class ProductForm implements OnInit {
    private readonly createProduct = inject(CreateProductUseCase);
    private readonly updateProduct = inject(UpdateProductUseCase);
    private readonly getProduct = inject(GetProductUseCase);
    private readonly listCategories = inject(ListCategoriesUseCase);
    private readonly router = inject(Router);

    readonly id = input<string>();
    readonly isEdit = computed(() => !!this.id());

    readonly categories = signal<readonly CategoryView[]>([]);

    readonly name = signal('');
    readonly description = signal('');
    readonly categoryId = signal('');
    readonly price = signal('');

    readonly nameError = signal('');
    readonly descriptionError = signal('');
    readonly categoryError = signal('');
    readonly priceError = signal('');
    readonly generalError = signal('');
    readonly submitting = signal(false);

    ngOnInit(): void {
        void this.init();
    }

    onCategorySelect(event: Event): void {
        this.categoryId.set((event.target as HTMLSelectElement).value);
    }

    async onSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.resetErrors();
        this.submitting.set(true);
        const id = this.id();
        const result = id
            ? await this.updateProduct.execute(UpdateProductCommand.of(id, this.form()))
            : await this.createProduct.execute(CreateProductCommand.of(this.form()));
        this.submitting.set(false);
        result.fold(
            () => void this.router.navigate(['/admin/cardapio']),
            (notification) => this.applyErrors(notification),
        );
    }

    private form(): NewProductInput {
        return {
            name: this.name(),
            description: this.description(),
            categoryId: this.categoryId(),
            price: this.price(),
        };
    }

    private async init(): Promise<void> {
        await this.loadCategories();
        const id = this.id();
        if (id) {
            await this.loadForEdit(id);
        }
    }

    private async loadCategories(): Promise<void> {
        const result = await this.listCategories.execute(
            ListCategoriesQuery.of({ status: CategoryStatus.ATIVA, size: 100 }),
        );
        result.fold(
            (pageView) => this.categories.set(pageView.content),
            () => this.categories.set([]),
        );
    }

    private async loadForEdit(id: string): Promise<void> {
        const result = await this.getProduct.execute(GetProductQuery.of(id));
        result.fold(
            (product) => {
                this.name.set(product.name);
                this.description.set(product.description ?? '');
                this.categoryId.set(product.categoryId);
                this.price.set(String(product.price.toReais()));
            },
            (notification) =>
                this.generalError.set(notification.errors[0]?.message ?? 'Produto não encontrado.'),
        );
    }

    private applyErrors(notification: Notification): void {
        this.nameError.set(notification.byField('name')[0]?.message ?? '');
        this.descriptionError.set(notification.byField('description')[0]?.message ?? '');
        this.categoryError.set(notification.byField('categoryId')[0]?.message ?? '');
        this.priceError.set(notification.byField('price')[0]?.message ?? '');
        const general = notification.errors.find(
            (e) => e.field === undefined && !e.code.startsWith('product.name'),
        );
        if (general) {
            this.generalError.set(general.message);
        } else {
            // product.name.duplicated normalmente não traz field; mostra no campo nome.
            const nameConflict = notification.errors.find((e) => e.code === 'product.name.duplicated');
            if (nameConflict && !this.nameError()) {
                this.nameError.set(nameConflict.message);
            }
        }
    }

    private resetErrors(): void {
        this.nameError.set('');
        this.descriptionError.set('');
        this.categoryError.set('');
        this.priceError.set('');
        this.generalError.set('');
    }
}
