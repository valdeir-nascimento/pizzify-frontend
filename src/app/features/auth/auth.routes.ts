import { Routes } from '@angular/router';
import { AuthGateway } from './application/ports/auth.gateway';
import { AccountsGateway } from './application/ports/accounts.gateway';
import { LoginUseCase } from './application/login/login.use-case';
import { RegisterUseCase } from './application/register/register.use-case';
import { ProvisionAccountUseCase } from './application/provision-account/provision-account.use-case';
import { ListAccountsUseCase } from './application/list-accounts/list-accounts.use-case';
import { GetAccountUseCase } from './application/get-account/get-account.use-case';
import { DeactivateAccountUseCase } from './application/deactivate-account/deactivate-account.use-case';
import { ReactivateAccountUseCase } from './application/reactivate-account/reactivate-account.use-case';
import { AuthHttpGateway } from './infrastructure/auth-http.gateway';
import { AccountsHttpGateway } from './infrastructure/accounts-http.gateway';
import { SessionLauncher } from './presentation/session-launcher';

export const authAccessRoutes: Routes = [
    {
        path: '',
        providers: [
            { provide: AuthGateway, useClass: AuthHttpGateway },
            LoginUseCase,
            RegisterUseCase,
            SessionLauncher,
        ],
        loadComponent: () =>
            import('./presentation/access-page/access-page').then((m) => m.AccessPage),
    },
];

export const authAccountsRoutes: Routes = [
    {
        path: '',
        providers: [
            { provide: AccountsGateway, useClass: AccountsHttpGateway },
            ProvisionAccountUseCase,
            ListAccountsUseCase,
            GetAccountUseCase,
            DeactivateAccountUseCase,
            ReactivateAccountUseCase,
        ],
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./presentation/accounts-page/accounts-page').then((m) => m.AccountsPage),
            },
            {
                path: 'nova',
                loadComponent: () =>
                    import('./presentation/account-provision-form/account-provision-form').then(
                        (m) => m.AccountProvisionForm,
                    ),
            },
            {
                path: ':id',
                loadComponent: () =>
                    import('./presentation/account-detail/account-detail').then(
                        (m) => m.AccountDetail,
                    ),
            },
        ],
    },
];
