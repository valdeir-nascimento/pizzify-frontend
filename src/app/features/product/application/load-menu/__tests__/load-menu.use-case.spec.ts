import { TestBed } from '@angular/core/testing';
import { Result } from '@core/result';
import { Price } from '../../../domain/price';
import { CategoryStatus } from '../../../domain/category-status';
import { ProductAvailability } from '../../../domain/product-availability';
import { CategoryPageView, ProductPageView, ProductView } from '../../common/views';
import { CategoriesGateway } from '../../ports/categories.gateway';
import { ProductsGateway } from '../../ports/products.gateway';
import { LoadMenuUseCase } from '../load-menu.use-case';

function product(id: string, categoryId: string): ProductView {
    return {
        id,
        name: `Produto ${id}`,
        description: null,
        categoryId,
        price: Price.of(10),
        availability: ProductAvailability.DISPONIVEL,
    };
}

class StubCategories extends CategoriesGateway {
    async list(): Promise<Result<CategoryPageView>> {
        return Result.success({
            content: [
                { id: 'cat-1', name: 'Pizzas', status: CategoryStatus.ATIVA },
                { id: 'cat-2', name: 'Bebidas', status: CategoryStatus.ATIVA },
            ],
            page: 0,
            size: 100,
            totalElements: 2,
            totalPages: 1,
        });
    }
    async create(): Promise<Result<never>> {
        throw new Error('n/a');
    }
    async update(): Promise<Result<never>> {
        throw new Error('n/a');
    }
    async deactivate(): Promise<Result<never>> {
        throw new Error('n/a');
    }
    async reactivate(): Promise<Result<never>> {
        throw new Error('n/a');
    }
}

class StubProducts extends ProductsGateway {
    async list(): Promise<Result<ProductPageView>> {
        // Só produtos da cat-1; cat-2 fica sem itens disponíveis.
        return Result.success({
            content: [product('p1', 'cat-1'), product('p2', 'cat-1')],
            page: 0,
            size: 100,
            totalElements: 2,
            totalPages: 1,
        });
    }
    async create(): Promise<Result<never>> {
        throw new Error('n/a');
    }
    async get(): Promise<Result<never>> {
        throw new Error('n/a');
    }
    async update(): Promise<Result<never>> {
        throw new Error('n/a');
    }
    async deactivate(): Promise<Result<never>> {
        throw new Error('n/a');
    }
    async reactivate(): Promise<Result<never>> {
        throw new Error('n/a');
    }
}

describe('LoadMenuUseCase', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                { provide: CategoriesGateway, useClass: StubCategories },
                { provide: ProductsGateway, useClass: StubProducts },
                LoadMenuUseCase,
            ],
        });
    });

    it('agrupa produtos disponíveis por categoria e descarta categorias sem itens', async () => {
        const result = await TestBed.inject(LoadMenuUseCase).execute();
        expect(result.isSuccess()).toBe(true);
        const sections = result.value().sections;
        expect(sections.length).toBe(1);
        expect(sections[0].category.name).toBe('Pizzas');
        expect(sections[0].products.length).toBe(2);
    });
});
