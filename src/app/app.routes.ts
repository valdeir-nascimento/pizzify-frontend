import { Routes } from '@angular/router';
import { requireRoles } from '@core/auth/role.guard';
import { Role } from '@core/auth/role';

/**
 * Rotas do shell: uma superfície por raiz, com layout e carregamento sob demanda
 * (loadComponent/loadChildren → chunks por superfície/domínio). Curinga → not-found
 * dentro do layout. Os domínios 015–027 registram suas rotas lazy na superfície adequada.
 */
export const routes: Routes = [
    // Superfícies específicas ANTES da raiz do Cliente (que, por ter caminho vazio + curinga,
    // casa como prefixo e engoliria /admin e /entregador se viesse primeiro).
    // Superfície do Painel administrativo (equipe/admin)
    {
        path: 'admin',
        canActivate: [requireRoles(Role.ADMINISTRADOR, Role.GERENTE, Role.ATENDENTE, Role.COZINHA)],
        loadComponent: () => import('@layouts/admin/layout/layout').then((m) => m.AdminLayout),
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () => import('@layouts/admin/home/home').then((m) => m.AdminHome),
            },
            {
                path: '**',
                loadComponent: () =>
                    import('@shared/ui/not-found/not-found').then((m) => m.NotFound),
            },
        ],
    },
    // Superfície do Entregador
    {
        path: 'entregador',
        canActivate: [requireRoles(Role.ENTREGADOR)],
        loadComponent: () =>
            import('@layouts/entregador/layout/layout').then((m) => m.EntregadorLayout),
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('@layouts/entregador/home/home').then((m) => m.EntregadorHome),
            },
            {
                path: '**',
                loadComponent: () =>
                    import('@shared/ui/not-found/not-found').then((m) => m.NotFound),
            },
        ],
    },
    // Superfície do Cliente (loja) — raiz. Vem por último: casa '' e tudo que não for
    // /admin ou /entregador; o curinga interno cai no not-found dentro do layout do cliente.
    {
        path: '',
        loadComponent: () => import('@layouts/cliente/layout/layout').then((m) => m.ClienteLayout),
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('@layouts/cliente/home/home').then((m) => m.ClienteHome),
            },
            {
                path: 'exemplo',
                loadChildren: () =>
                    import('@features/_example/example.routes').then((m) => m.exampleRoutes),
            },
            {
                path: 'ui-kit',
                loadComponent: () =>
                    import('@shared/ui/catalog/ui-kit-catalog').then((m) => m.UiKitCatalog),
            },
            {
                path: '**',
                loadComponent: () =>
                    import('@shared/ui/not-found/not-found').then((m) => m.NotFound),
            },
        ],
    },
];
