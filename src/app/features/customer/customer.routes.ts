import { Routes } from '@angular/router';
import { CustomersGateway } from './application/ports/customers.gateway';
import { CreateCustomerUseCase } from './application/create-customer/create-customer.use-case';
import { GetCustomerUseCase } from './application/get-customer/get-customer.use-case';
import { ListCustomersUseCase } from './application/list-customers/list-customers.use-case';
import { UpdateCustomerUseCase } from './application/update-customer/update-customer.use-case';
import { DeactivateCustomerUseCase } from './application/deactivate-customer/deactivate-customer.use-case';
import { CustomersHttpGateway } from './infrastructure/customers-http.gateway';
import { AddressesGateway } from './application/ports/addresses.gateway';
import { AddressesHttpGateway } from './infrastructure/addresses-http.gateway';
import { ListAddressesUseCase } from './application/list-addresses/list-addresses.use-case';
import { AddAddressUseCase } from './application/add-address/add-address.use-case';
import { UpdateAddressUseCase } from './application/update-address/update-address.use-case';
import { RemoveAddressUseCase } from './application/remove-address/remove-address.use-case';
import { SetDefaultAddressUseCase } from './application/set-default-address/set-default-address.use-case';
import { CepLookupGateway } from './application/ports/cep-lookup.gateway';
import { CepLookupHttpGateway } from './infrastructure/cep-lookup-http.gateway';
import { LookupCepUseCase } from './application/lookup-cep/lookup-cep.use-case';
import { CustomerLinkStore } from './presentation/customer-link-store';

const customerProviders = [
    { provide: CustomersGateway, useClass: CustomersHttpGateway },
    CreateCustomerUseCase,
    GetCustomerUseCase,
    ListCustomersUseCase,
    UpdateCustomerUseCase,
    DeactivateCustomerUseCase,
    { provide: AddressesGateway, useClass: AddressesHttpGateway },
    ListAddressesUseCase,
    AddAddressUseCase,
    UpdateAddressUseCase,
    RemoveAddressUseCase,
    SetDefaultAddressUseCase,
    { provide: CepLookupGateway, useClass: CepLookupHttpGateway },
    LookupCepUseCase,
];

export const customerAdminRoutes: Routes = [
    {
        path: '',
        providers: customerProviders,
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./presentation/customers-page/customers-page').then((m) => m.CustomersPage),
            },
            {
                path: 'novo',
                loadComponent: () =>
                    import('./presentation/customer-form/customer-form').then((m) => m.CustomerForm),
            },
            {
                path: ':id',
                loadComponent: () =>
                    import('./presentation/customer-detail/customer-detail').then((m) => m.CustomerDetail),
            },
            {
                path: ':id/editar',
                loadComponent: () =>
                    import('./presentation/customer-form/customer-form').then((m) => m.CustomerForm),
            },
        ],
    },
];

export const customerAccountRoutes: Routes = [
    {
        path: '',
        providers: [...customerProviders, CustomerLinkStore],
        loadComponent: () =>
            import('./presentation/my-account-page/my-account-page').then((m) => m.MyAccountPage),
    },
];
