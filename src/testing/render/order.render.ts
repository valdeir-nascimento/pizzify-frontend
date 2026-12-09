import { Type } from '@angular/core';
import { render, RenderComponentOptions } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { OrdersGateway } from '@features/order/application/ports/orders.gateway';
import { CustomersLookupGateway } from '@features/order/application/ports/customers-lookup.gateway';
import { AddressesLookupGateway } from '@features/order/application/ports/addresses-lookup.gateway';
import { ProductsLookupGateway } from '@features/order/application/ports/products-lookup.gateway';
import { KitchenDispatchGateway } from '@features/order/application/ports/kitchen-dispatch.gateway';
import { InventoryConsumptionGateway } from '@features/order/application/ports/inventory-consumption.gateway';
import { OrdersHttpGateway } from '@features/order/infrastructure/orders-http.gateway';
import { CustomersLookupHttpGateway } from '@features/order/infrastructure/customers-lookup-http.gateway';
import { AddressesLookupHttpGateway } from '@features/order/infrastructure/addresses-lookup-http.gateway';
import { ProductsLookupHttpGateway } from '@features/order/infrastructure/products-lookup-http.gateway';
import { KitchenDispatchHttpGateway } from '@features/order/infrastructure/kitchen-dispatch-http.gateway';
import { InventoryConsumptionHttpGateway } from '@features/order/infrastructure/inventory-consumption-http.gateway';
import { PlaceOrderUseCase } from '@features/order/application/place-order/place-order.use-case';
import { DispatchToKitchenUseCase } from '@features/order/application/dispatch-to-kitchen/dispatch-to-kitchen.use-case';
import { ConsumeStockUseCase } from '@features/order/application/consume-stock/consume-stock.use-case';
import { GetConsumptionUseCase } from '@features/order/application/get-consumption/get-consumption.use-case';
import { ListOrdersUseCase } from '@features/order/application/list-orders/list-orders.use-case';
import { GetOrderUseCase } from '@features/order/application/get-order/get-order.use-case';
import { AdvanceOrderUseCase } from '@features/order/application/advance-order/advance-order.use-case';
import { CancelOrderUseCase } from '@features/order/application/cancel-order/cancel-order.use-case';
import { ListActiveCustomersUseCase } from '@features/order/application/lookups/list-active-customers.use-case';
import { ListCustomerAddressesUseCase } from '@features/order/application/lookups/list-customer-addresses.use-case';
import { ListAvailableProductsUseCase } from '@features/order/application/lookups/list-available-products.use-case';

export const ORDER_BASE = 'http://localhost:8080';

function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({
        apiBaseUrl: ORDER_BASE,
        environmentName: 'test',
        requestTimeoutMs: 1000,
        featureFlags: {},
    });
    return store;
}

/** Providers de pedidos com gateways HTTP reais sobre MSW (sem backend). */
export function orderProviders() {
    return [
        provideHttpClient(withFetch()),
        provideRouter([]),
        { provide: ConfigStore, useFactory: configuredStore },
        { provide: OrdersGateway, useClass: OrdersHttpGateway },
        { provide: CustomersLookupGateway, useClass: CustomersLookupHttpGateway },
        { provide: AddressesLookupGateway, useClass: AddressesLookupHttpGateway },
        { provide: ProductsLookupGateway, useClass: ProductsLookupHttpGateway },
        { provide: KitchenDispatchGateway, useClass: KitchenDispatchHttpGateway },
        { provide: InventoryConsumptionGateway, useClass: InventoryConsumptionHttpGateway },
        PlaceOrderUseCase,
        DispatchToKitchenUseCase,
        ConsumeStockUseCase,
        GetConsumptionUseCase,
        ListOrdersUseCase,
        GetOrderUseCase,
        AdvanceOrderUseCase,
        CancelOrderUseCase,
        ListActiveCustomersUseCase,
        ListCustomerAddressesUseCase,
        ListAvailableProductsUseCase,
    ];
}

export function renderOrderComponent<T>(component: Type<T>, options?: RenderComponentOptions<T>) {
    return render(component, {
        ...options,
        providers: [...orderProviders(), ...(options?.providers ?? [])],
    });
}
