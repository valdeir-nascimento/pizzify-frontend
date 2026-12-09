import { Routes } from '@angular/router';
import { OrdersGateway } from './application/ports/orders.gateway';
import { CustomersLookupGateway } from './application/ports/customers-lookup.gateway';
import { AddressesLookupGateway } from './application/ports/addresses-lookup.gateway';
import { ProductsLookupGateway } from './application/ports/products-lookup.gateway';
import { KitchenDispatchGateway } from './application/ports/kitchen-dispatch.gateway';
import { InventoryConsumptionGateway } from './application/ports/inventory-consumption.gateway';
import { OrdersHttpGateway } from './infrastructure/orders-http.gateway';
import { CustomersLookupHttpGateway } from './infrastructure/customers-lookup-http.gateway';
import { AddressesLookupHttpGateway } from './infrastructure/addresses-lookup-http.gateway';
import { ProductsLookupHttpGateway } from './infrastructure/products-lookup-http.gateway';
import { KitchenDispatchHttpGateway } from './infrastructure/kitchen-dispatch-http.gateway';
import { InventoryConsumptionHttpGateway } from './infrastructure/inventory-consumption-http.gateway';
import { PlaceOrderUseCase } from './application/place-order/place-order.use-case';
import { DispatchToKitchenUseCase } from './application/dispatch-to-kitchen/dispatch-to-kitchen.use-case';
import { ConsumeStockUseCase } from './application/consume-stock/consume-stock.use-case';
import { GetConsumptionUseCase } from './application/get-consumption/get-consumption.use-case';
import { ListOrdersUseCase } from './application/list-orders/list-orders.use-case';
import { GetOrderUseCase } from './application/get-order/get-order.use-case';
import { AdvanceOrderUseCase } from './application/advance-order/advance-order.use-case';
import { CancelOrderUseCase } from './application/cancel-order/cancel-order.use-case';
import { ListActiveCustomersUseCase } from './application/lookups/list-active-customers.use-case';
import { ListCustomerAddressesUseCase } from './application/lookups/list-customer-addresses.use-case';
import { ListAvailableProductsUseCase } from './application/lookups/list-available-products.use-case';

const orderProviders = [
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

export const orderAdminRoutes: Routes = [
    {
        path: '',
        providers: orderProviders,
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./presentation/orders-page/orders-page').then((m) => m.OrdersPage),
            },
            {
                path: 'novo',
                loadComponent: () =>
                    import('./presentation/place-order-page/place-order-page').then(
                        (m) => m.PlaceOrderPage,
                    ),
            },
            {
                path: ':id',
                loadComponent: () =>
                    import('./presentation/order-detail-page/order-detail-page').then(
                        (m) => m.OrderDetailPage,
                    ),
            },
        ],
    },
];

export const orderCartRoutes: Routes = [
    {
        path: '',
        providers: orderProviders,
        loadComponent: () => import('./presentation/cart-page/cart-page').then((m) => m.CartPage),
    },
];

export const orderMyOrdersRoutes: Routes = [
    {
        path: '',
        providers: orderProviders,
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./presentation/my-orders-page/my-orders-page').then((m) => m.MyOrdersPage),
            },
            {
                path: ':id',
                loadComponent: () =>
                    import('./presentation/order-detail-page/order-detail-page').then(
                        (m) => m.OrderDetailPage,
                    ),
            },
        ],
    },
];
