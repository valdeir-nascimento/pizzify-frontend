import { Routes } from '@angular/router';
import { InventoryGateway } from './application/ports/inventory.gateway';
import { ProductsLookupGateway } from './application/ports/products-lookup.gateway';
import { InventoryHttpGateway } from './infrastructure/inventory-http.gateway';
import { ProductsLookupHttpGateway } from './infrastructure/products-lookup-http.gateway';
import { ListStockItemsUseCase } from './application/list-stock-items/list-stock-items.use-case';
import { GetStockItemUseCase } from './application/get-stock-item/get-stock-item.use-case';
import { ListLowStockUseCase } from './application/list-low-stock/list-low-stock.use-case';
import { ListMovementsUseCase } from './application/list-movements/list-movements.use-case';
import { GetRecipeUseCase } from './application/get-recipe/get-recipe.use-case';
import { ListAvailableProductsUseCase } from './application/list-available-products/list-available-products.use-case';
import { CreateStockItemUseCase } from './application/create-stock-item/create-stock-item.use-case';
import { UpdateStockItemUseCase } from './application/update-stock-item/update-stock-item.use-case';
import { SetStockItemStatusUseCase } from './application/set-stock-item-status/set-stock-item-status.use-case';
import { RegisterMovementUseCase } from './application/register-movement/register-movement.use-case';
import { AdjustStockUseCase } from './application/adjust-stock/adjust-stock.use-case';
import { DefineRecipeUseCase } from './application/define-recipe/define-recipe.use-case';

/** Providers do estoque: gateways (porta→HTTP) + use cases (leitura e comando). */
export const inventoryProviders = [
    { provide: InventoryGateway, useClass: InventoryHttpGateway },
    { provide: ProductsLookupGateway, useClass: ProductsLookupHttpGateway },
    ListStockItemsUseCase,
    GetStockItemUseCase,
    ListLowStockUseCase,
    ListMovementsUseCase,
    GetRecipeUseCase,
    ListAvailableProductsUseCase,
    CreateStockItemUseCase,
    UpdateStockItemUseCase,
    SetStockItemStatusUseCase,
    RegisterMovementUseCase,
    AdjustStockUseCase,
    DefineRecipeUseCase,
];

export const inventoryAdminRoutes: Routes = [
    {
        path: '',
        providers: inventoryProviders,
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./presentation/stock-page/stock-page').then((m) => m.StockPage),
            },
            {
                path: 'fichas',
                loadComponent: () =>
                    import('./presentation/recipe-page/recipe-page').then((m) => m.RecipePage),
            },
            {
                path: ':id/movimentacoes',
                loadComponent: () =>
                    import('./presentation/movements-page/movements-page').then((m) => m.MovementsPage),
            },
        ],
    },
];
