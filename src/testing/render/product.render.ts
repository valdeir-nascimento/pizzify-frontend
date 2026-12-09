import { Type } from '@angular/core';
import { render, RenderComponentOptions } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { CategoriesGateway } from '@features/product/application/ports/categories.gateway';
import { ProductsGateway } from '@features/product/application/ports/products.gateway';
import { CategoriesHttpGateway } from '@features/product/infrastructure/categories-http.gateway';
import { ProductsHttpGateway } from '@features/product/infrastructure/products-http.gateway';
import { CreateCategoryUseCase } from '@features/product/application/create-category/create-category.use-case';
import { ListCategoriesUseCase } from '@features/product/application/list-categories/list-categories.use-case';
import { UpdateCategoryUseCase } from '@features/product/application/update-category/update-category.use-case';
import { DeactivateCategoryUseCase } from '@features/product/application/deactivate-category/deactivate-category.use-case';
import { ReactivateCategoryUseCase } from '@features/product/application/reactivate-category/reactivate-category.use-case';
import { CreateProductUseCase } from '@features/product/application/create-product/create-product.use-case';
import { ListProductsUseCase } from '@features/product/application/list-products/list-products.use-case';
import { GetProductUseCase } from '@features/product/application/get-product/get-product.use-case';
import { UpdateProductUseCase } from '@features/product/application/update-product/update-product.use-case';
import { DeactivateProductUseCase } from '@features/product/application/deactivate-product/deactivate-product.use-case';
import { ReactivateProductUseCase } from '@features/product/application/reactivate-product/reactivate-product.use-case';
import { LoadMenuUseCase } from '@features/product/application/load-menu/load-menu.use-case';

export const PRODUCT_BASE = 'http://localhost:8080';

function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({
        apiBaseUrl: PRODUCT_BASE,
        environmentName: 'test',
        requestTimeoutMs: 1000,
        featureFlags: {},
    });
    return store;
}

/** Providers do catálogo com gateways HTTP reais sobre MSW (sem backend). */
export function productProviders() {
    return [
        provideHttpClient(withFetch()),
        provideRouter([]),
        { provide: ConfigStore, useFactory: configuredStore },
        { provide: CategoriesGateway, useClass: CategoriesHttpGateway },
        { provide: ProductsGateway, useClass: ProductsHttpGateway },
        CreateCategoryUseCase,
        ListCategoriesUseCase,
        UpdateCategoryUseCase,
        DeactivateCategoryUseCase,
        ReactivateCategoryUseCase,
        CreateProductUseCase,
        ListProductsUseCase,
        GetProductUseCase,
        UpdateProductUseCase,
        DeactivateProductUseCase,
        ReactivateProductUseCase,
        LoadMenuUseCase,
    ];
}

export function renderProductComponent<T>(
    component: Type<T>,
    options?: RenderComponentOptions<T>,
) {
    return render(component, {
        ...options,
        providers: [...productProviders(), ...(options?.providers ?? [])],
    });
}
