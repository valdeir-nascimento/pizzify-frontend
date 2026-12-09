import { Routes } from '@angular/router';
import { CategoriesGateway } from './application/ports/categories.gateway';
import { ProductsGateway } from './application/ports/products.gateway';
import { CategoriesHttpGateway } from './infrastructure/categories-http.gateway';
import { ProductsHttpGateway } from './infrastructure/products-http.gateway';
import { CreateCategoryUseCase } from './application/create-category/create-category.use-case';
import { ListCategoriesUseCase } from './application/list-categories/list-categories.use-case';
import { UpdateCategoryUseCase } from './application/update-category/update-category.use-case';
import { DeactivateCategoryUseCase } from './application/deactivate-category/deactivate-category.use-case';
import { ReactivateCategoryUseCase } from './application/reactivate-category/reactivate-category.use-case';
import { CreateProductUseCase } from './application/create-product/create-product.use-case';
import { ListProductsUseCase } from './application/list-products/list-products.use-case';
import { GetProductUseCase } from './application/get-product/get-product.use-case';
import { UpdateProductUseCase } from './application/update-product/update-product.use-case';
import { DeactivateProductUseCase } from './application/deactivate-product/deactivate-product.use-case';
import { ReactivateProductUseCase } from './application/reactivate-product/reactivate-product.use-case';
import { LoadMenuUseCase } from './application/load-menu/load-menu.use-case';

const productProviders = [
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

export const productAdminRoutes: Routes = [
    {
        path: '',
        providers: productProviders,
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./presentation/products-page/products-page').then((m) => m.ProductsPage),
            },
            {
                path: 'categorias',
                loadComponent: () =>
                    import('./presentation/categories-page/categories-page').then((m) => m.CategoriesPage),
            },
            {
                path: 'novo',
                loadComponent: () =>
                    import('./presentation/product-form/product-form').then((m) => m.ProductForm),
            },
            {
                path: ':id/editar',
                loadComponent: () =>
                    import('./presentation/product-form/product-form').then((m) => m.ProductForm),
            },
        ],
    },
];

export const productCatalogRoutes: Routes = [
    {
        path: '',
        providers: productProviders,
        loadComponent: () => import('./presentation/menu-page/menu-page').then((m) => m.MenuPage),
    },
];
