import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { CategoryStatus } from '../../domain/category-status';
import { CategoryData } from '../../domain/category';
import { CategoryPageView, CategoryView } from '../common/views';
import { CategoriesGateway } from '../ports/categories.gateway';
import { ListCategoriesQuery } from '../list-categories/list-categories.query';
import { CreateCategoryUseCase } from '../create-category/create-category.use-case';
import { CreateCategoryCommand } from '../create-category/create-category.command';
import { ListCategoriesUseCase } from '../list-categories/list-categories.use-case';
import { DeactivateCategoryUseCase } from '../deactivate-category/deactivate-category.use-case';
import { DeactivateCategoryCommand } from '../deactivate-category/deactivate-category.command';

const A_VIEW: CategoryView = { id: 'cat-1', name: 'Pizzas', status: CategoryStatus.ATIVA };
const A_PAGE: CategoryPageView = { content: [A_VIEW], page: 0, size: 20, totalElements: 1, totalPages: 1 };

class FakeCategoriesGateway extends CategoriesGateway {
    createResult: Result<CategoryView> = Result.success(A_VIEW);
    deactivateResult: Result<CategoryView> = Result.success({ ...A_VIEW, status: CategoryStatus.INATIVA });
    createCalled = false;
    lastData: CategoryData | null = null;
    async create(data: CategoryData): Promise<Result<CategoryView>> {
        this.createCalled = true;
        this.lastData = data;
        return this.createResult;
    }
    async list(): Promise<Result<CategoryPageView>> {
        return Result.success(A_PAGE);
    }
    async update(): Promise<Result<CategoryView>> {
        return Result.success(A_VIEW);
    }
    async deactivate(): Promise<Result<CategoryView>> {
        return this.deactivateResult;
    }
    async reactivate(): Promise<Result<CategoryView>> {
        return Result.success(A_VIEW);
    }
}

describe('Category use cases', () => {
    let gateway: FakeCategoriesGateway;

    beforeEach(() => {
        gateway = new FakeCategoriesGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: CategoriesGateway, useValue: gateway },
                CreateCategoryUseCase,
                ListCategoriesUseCase,
                DeactivateCategoryUseCase,
            ],
        });
    });

    it('cria categoria com nome válido', async () => {
        const result = await TestBed.inject(CreateCategoryUseCase).execute(
            CreateCategoryCommand.of({ name: 'Bebidas' }),
        );
        expect(result.isSuccess()).toBe(true);
        expect(gateway.createCalled).toBe(true);
        expect(gateway.lastData).toBeInstanceOf(CategoryData);
    });

    it('barra nome inválido antes da porta', async () => {
        const result = await TestBed.inject(CreateCategoryUseCase).execute(
            CreateCategoryCommand.of({ name: '' }),
        );
        expect(result.isFailure()).toBe(true);
        expect(gateway.createCalled).toBe(false);
        expect(result.notification().byField('name').length).toBe(1);
    });

    it('lista categorias', async () => {
        const result = await TestBed.inject(ListCategoriesUseCase).execute(ListCategoriesQuery.of());
        expect(result.value().content.length).toBe(1);
    });

    it('propaga recusa ao desativar com produtos', async () => {
        gateway.deactivateResult = Result.failure<CategoryView>(
            Notification.create().add(NotificationError.of('category.has_products', 'Há produtos.')),
        );
        const result = await TestBed.inject(DeactivateCategoryUseCase).execute(
            DeactivateCategoryCommand.of('cat-1'),
        );
        expect(result.isFailure()).toBe(true);
        expect(result.notification().errors[0].code).toBe('category.has_products');
    });
});
