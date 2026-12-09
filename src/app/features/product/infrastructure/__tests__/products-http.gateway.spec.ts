import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ConfigStore } from '@core/config/config-store';
import { ProductData } from '../../domain/product';
import { ProductAvailability } from '../../domain/product-availability';
import { ProductsHttpGateway } from '../products-http.gateway';
import { ListProductsQuery } from '../../application/list-products/list-products.query';
import {
    mswServer,
    createProductOk,
    createProductDuplicate,
    createProductInvalidCategory,
    productsPage,
    deactivateProductOk,
} from '@testing/msw';

const BASE = 'http://localhost:8080';

describe('ProductsHttpGateway (MSW)', () => {
    let gateway: ProductsHttpGateway;

    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(withFetch()), ProductsHttpGateway],
        });
        TestBed.inject(ConfigStore).set({
            apiBaseUrl: BASE,
            environmentName: 'test',
            requestTimeoutMs: 1000,
            featureFlags: {},
        });
        gateway = TestBed.inject(ProductsHttpGateway);
    });

    const data = (): ProductData =>
        ProductData.of({ name: 'Margherita', categoryId: 'cat-1', price: 39.9 });

    it('cria → 201 ProductView (price como Price)', async () => {
        mswServer.use(createProductOk(BASE, { price: 39.9 }));
        const result = await gateway.create(data());
        expect(result.isSuccess()).toBe(true);
        expect(result.value().price.format()).toContain('39,90');
        expect(result.value().availability).toBe(ProductAvailability.DISPONIVEL);
    });

    it('cria duplicado → 409', async () => {
        mswServer.use(createProductDuplicate(BASE));
        expect((await gateway.create(data())).notification().codes()).toContain('product.name.duplicated');
    });

    it('categoria inválida → 422 (campo categoryId)', async () => {
        mswServer.use(createProductInvalidCategory(BASE));
        const result = await gateway.create(data());
        expect(result.notification().byField('categoryId')[0].code).toBe('product.category.invalid');
    });

    it('lista → página de views', async () => {
        mswServer.use(productsPage(BASE, [{ id: 'p1' }, { id: 'p2' }]));
        expect((await gateway.list(ListProductsQuery.of())).value().content.length).toBe(2);
    });

    it('desativar → indisponível', async () => {
        mswServer.use(deactivateProductOk(BASE, 'p1'));
        expect((await gateway.deactivate('p1')).value().availability).toBe(ProductAvailability.INDISPONIVEL);
    });
});
