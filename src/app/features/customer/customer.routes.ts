import { Routes } from '@angular/router';
import { CustomersGateway } from './application/ports/customers.gateway';
import { CreateCustomerUseCase } from './application/create-customer/create-customer.use-case';
import { GetCustomerUseCase } from './application/get-customer/get-customer.use-case';
import { ListCustomersUseCase } from './application/list-customers/list-customers.use-case';
import { UpdateCustomerUseCase } from './application/update-customer/update-customer.use-case';
import { DeactivateCustomerUseCase } from './application/deactivate-customer/deactivate-customer.use-case';
import { CustomersHttpGateway } from './infrastructure/customers-http.gateway';
import { CustomerLinkStore } from './presentation/customer-link-store';

/** Provedores comuns às duas superfícies: liga a porta ao adapter HTTP e os casos de uso. */
const customerProviders = [
    { provide: CustomersGateway, useClass: CustomersHttpGateway },
    CreateCustomerUseCase,
    GetCustomerUseCase,
    ListCustomersUseCase,
    UpdateCustomerUseCase,
    DeactivateCustomerUseCase,
];

/** Gestão de clientes (equipe), montada sob /admin/clientes. */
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

/** Autosserviço "minha conta" (cliente), montado sob /minha-conta. */
export const customerAccountRoutes: Routes = [
    {
        path: '',
        providers: [...customerProviders, CustomerLinkStore],
        loadComponent: () =>
            import('./presentation/my-account-page/my-account-page').then((m) => m.MyAccountPage),
    },
];
