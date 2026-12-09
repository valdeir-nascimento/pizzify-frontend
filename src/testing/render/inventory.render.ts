import { Type } from '@angular/core';
import { render, RenderComponentOptions } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { InventoryGateway } from '@features/inventory/application/ports/inventory.gateway';
import { ProductsLookupGateway } from '@features/inventory/application/ports/products-lookup.gateway';
import { InventoryHttpGateway } from '@features/inventory/infrastructure/inventory-http.gateway';
import { ProductsLookupHttpGateway } from '@features/inventory/infrastructure/products-lookup-http.gateway';
import { ListStockItemsUseCase } from '@features/inventory/application/list-stock-items/list-stock-items.use-case';
import { GetStockItemUseCase } from '@features/inventory/application/get-stock-item/get-stock-item.use-case';
import { ListLowStockUseCase } from '@features/inventory/application/list-low-stock/list-low-stock.use-case';
import { ListMovementsUseCase } from '@features/inventory/application/list-movements/list-movements.use-case';
import { GetRecipeUseCase } from '@features/inventory/application/get-recipe/get-recipe.use-case';
import { ListAvailableProductsUseCase } from '@features/inventory/application/list-available-products/list-available-products.use-case';
import { CreateStockItemUseCase } from '@features/inventory/application/create-stock-item/create-stock-item.use-case';
import { UpdateStockItemUseCase } from '@features/inventory/application/update-stock-item/update-stock-item.use-case';
import { SetStockItemStatusUseCase } from '@features/inventory/application/set-stock-item-status/set-stock-item-status.use-case';
import { RegisterMovementUseCase } from '@features/inventory/application/register-movement/register-movement.use-case';
import { AdjustStockUseCase } from '@features/inventory/application/adjust-stock/adjust-stock.use-case';
import { DefineRecipeUseCase } from '@features/inventory/application/define-recipe/define-recipe.use-case';

export const INVENTORY_BASE = 'http://localhost:8080';

function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({
        apiBaseUrl: INVENTORY_BASE,
        environmentName: 'test',
        requestTimeoutMs: 1000,
        featureFlags: {},
    });
    return store;
}

/** Providers do estoque com gateways HTTP reais sobre MSW (sem backend). */
export function inventoryProviders() {
    return [
        provideHttpClient(withFetch()),
        provideRouter([]),
        { provide: ConfigStore, useFactory: configuredStore },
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
}

export function renderInventoryComponent<T>(component: Type<T>, options?: RenderComponentOptions<T>) {
    return render(component, {
        ...options,
        providers: [...inventoryProviders(), ...(options?.providers ?? [])],
    });
}
