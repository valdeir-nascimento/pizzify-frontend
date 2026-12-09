import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ConfigStore } from '@core/config/config-store';
import { CategoryData } from '../../domain/category';
import { CategoryStatus } from '../../domain/category-status';
import { CategoriesHttpGateway } from '../categories-http.gateway';
import { ListCategoriesQuery } from '../../application/list-categories/list-categories.query';
import {
    mswServer,
    createCategoryOk,
    createCategoryDuplicate,
    categoriesPage,
    deactivateCategoryHasProducts,
} from '@testing/msw';

const BASE = 'http://localhost:8080';

describe('CategoriesHttpGateway (MSW)', () => {
    let gateway: CategoriesHttpGateway;

    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(withFetch()), CategoriesHttpGateway],
        });
        TestBed.inject(ConfigStore).set({
            apiBaseUrl: BASE,
            environmentName: 'test',
            requestTimeoutMs: 1000,
            featureFlags: {},
        });
        gateway = TestBed.inject(CategoriesHttpGateway);
    });

    it('cria → 201 CategoryView', async () => {
        mswServer.use(createCategoryOk(BASE, { id: 'c1', name: 'Pizzas' }));
        const result = await gateway.create(CategoryData.of({ name: 'Pizzas' }));
        expect(result.isSuccess()).toBe(true);
        expect(result.value().status).toBe(CategoryStatus.ATIVA);
    });

    it('cria duplicado → 409', async () => {
        mswServer.use(createCategoryDuplicate(BASE));
        const result = await gateway.create(CategoryData.of({ name: 'Pizzas' }));
        expect(result.notification().codes()).toContain('category.name.duplicated');
    });

    it('lista → página de views', async () => {
        mswServer.use(categoriesPage(BASE, [{ id: 'c1', name: 'Pizzas' }, { id: 'c2', name: 'Bebidas' }]));
        const result = await gateway.list(ListCategoriesQuery.of());
        expect(result.value().content.length).toBe(2);
    });

    it('desativar com produtos → 409 has_products', async () => {
        mswServer.use(deactivateCategoryHasProducts(BASE, 'c1'));
        const result = await gateway.deactivate('c1');
        expect(result.notification().codes()).toContain('category.has_products');
    });
});
