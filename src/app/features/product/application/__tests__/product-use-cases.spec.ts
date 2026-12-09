import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { Price } from '../../domain/price';
import { ProductData } from '../../domain/product';
import { ProductAvailability } from '../../domain/product-availability';
import { ProductPageView, ProductView } from '../common/views';
import { ProductsGateway } from '../ports/products.gateway';
import { ListProductsQuery } from '../list-products/list-products.query';
import { CreateProductUseCase } from '../create-product/create-product.use-case';
import { CreateProductCommand } from '../create-product/create-product.command';
import { ListProductsUseCase } from '../list-products/list-products.use-case';
import { GetProductUseCase } from '../get-product/get-product.use-case';
import { GetProductQuery } from '../get-product/get-product.query';

export const A_PRODUCT: ProductView = {
    id: 'prod-1',
    name: 'Margherita',
    description: null,
    categoryId: 'cat-1',
    price: Price.of(39.9),
    availability: ProductAvailability.DISPONIVEL,
};

export class FakeProductsGateway extends ProductsGateway {
    createResult: Result<ProductView> = Result.success(A_PRODUCT);
    createCalled = false;
    lastData: ProductData | null = null;
    async create(data: ProductData): Promise<Result<ProductView>> {
        this.createCalled = true;
        this.lastData = data;
        return this.createResult;
    }
    async list(): Promise<Result<ProductPageView>> {
        return Result.success({ content: [A_PRODUCT], page: 0, size: 20, totalElements: 1, totalPages: 1 });
    }
    async get(): Promise<Result<ProductView>> {
        return Result.success(A_PRODUCT);
    }
    async update(): Promise<Result<ProductView>> {
        return Result.success(A_PRODUCT);
    }
    async deactivate(): Promise<Result<ProductView>> {
        return Result.success({ ...A_PRODUCT, availability: ProductAvailability.INDISPONIVEL });
    }
    async reactivate(): Promise<Result<ProductView>> {
        return Result.success(A_PRODUCT);
    }
}

describe('Product use cases (escrita/leitura)', () => {
    let gateway: FakeProductsGateway;

    beforeEach(() => {
        gateway = new FakeProductsGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: ProductsGateway, useValue: gateway },
                CreateProductUseCase,
                ListProductsUseCase,
                GetProductUseCase,
            ],
        });
    });

    it('cria produto válido', async () => {
        const result = await TestBed.inject(CreateProductUseCase).execute(
            CreateProductCommand.of({ name: 'Calabresa', categoryId: 'cat-1', price: 42 }),
        );
        expect(result.isSuccess()).toBe(true);
        expect(gateway.createCalled).toBe(true);
    });

    it('barra dados inválidos (acumula) sem tocar a porta', async () => {
        const result = await TestBed.inject(CreateProductUseCase).execute(
            CreateProductCommand.of({ name: '', categoryId: '', price: 0 }),
        );
        expect(result.isFailure()).toBe(true);
        expect(gateway.createCalled).toBe(false);
        expect(result.notification().errors.length).toBeGreaterThanOrEqual(3);
    });

    it('propaga conflito de nome do backend', async () => {
        gateway.createResult = Result.failure<ProductView>(
            Notification.create().add(
                NotificationError.of('product.name.duplicated', 'Nome já usado nesta categoria.'),
            ),
        );
        const result = await TestBed.inject(CreateProductUseCase).execute(
            CreateProductCommand.of({ name: 'Margherita', categoryId: 'cat-1', price: 10 }),
        );
        expect(result.notification().errors[0].code).toBe('product.name.duplicated');
    });

    it('lista e consulta', async () => {
        expect((await TestBed.inject(ListProductsUseCase).execute(ListProductsQuery.of())).value().content.length).toBe(1);
        expect((await TestBed.inject(GetProductUseCase).execute(GetProductQuery.of('prod-1'))).value().name).toBe('Margherita');
    });
});
