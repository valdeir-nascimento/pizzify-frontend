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
                // Gestão de contas: exclusiva do ADMINISTRADOR (mais restrita que a superfície).
                path: 'contas',
                canActivate: [requireRoles(Role.ADMINISTRADOR)],
                loadChildren: () =>
                    import('@features/auth/auth.routes').then((m) => m.authAccountsRoutes),
            },
            {
                // Gestão de clientes: equipe de atendimento/gerência/administração.
                path: 'clientes',
                canActivate: [requireRoles(Role.ATENDENTE, Role.GERENTE, Role.ADMINISTRADOR)],
                loadChildren: () =>
                    import('@features/customer/customer.routes').then((m) => m.customerAdminRoutes),
            },
            {
                // Gestão do cardápio: categorias e produtos (equipe).
                path: 'cardapio',
                canActivate: [requireRoles(Role.ATENDENTE, Role.GERENTE, Role.ADMINISTRADOR)],
                loadChildren: () =>
                    import('@features/product/product.routes').then((m) => m.productAdminRoutes),
            },
            {
                // Gestão de pedidos: lista/registro/ciclo de vida (equipe).
                path: 'pedidos',
                canActivate: [requireRoles(Role.ATENDENTE, Role.GERENTE, Role.ADMINISTRADOR)],
                loadChildren: () =>
                    import('@features/order/order.routes').then((m) => m.orderAdminRoutes),
            },
            {
                // Painel da cozinha: fila de produção (cozinha/gerência/administração).
                path: 'cozinha',
                canActivate: [requireRoles(Role.COZINHA, Role.GERENTE, Role.ADMINISTRADOR)],
                loadChildren: () =>
                    import('@features/kitchen/kitchen.routes').then((m) => m.kitchenAdminRoutes),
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
    // Acesso público (login + autorregistro). Fora das superfícies e ANTES da raiz do
    // cliente, para não cair no curinga/not-found do layout do cliente.
    {
        path: 'acesso',
        loadChildren: () => import('@features/auth/auth.routes').then((m) => m.authAccessRoutes),
    },
    {
        path: 'nao-autorizado',
        loadComponent: () =>
            import('@shared/ui/not-authorized/not-authorized').then((m) => m.NotAuthorized),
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
                // Vitrine do cardápio: navegação pública dos itens disponíveis.
                path: 'cardapio',
                loadChildren: () =>
                    import('@features/product/product.routes').then((m) => m.productCatalogRoutes),
            },
            {
                // Minha conta: autosserviço do cliente autenticado.
                path: 'minha-conta',
                canActivate: [requireRoles(Role.CLIENTE)],
                loadChildren: () =>
                    import('@features/customer/customer.routes').then((m) => m.customerAccountRoutes),
            },
            {
                // Carrinho + checkout do cliente.
                path: 'carrinho',
                canActivate: [requireRoles(Role.CLIENTE)],
                loadChildren: () => import('@features/order/order.routes').then((m) => m.orderCartRoutes),
            },
            {
                // Acompanhamento dos pedidos do próprio cliente.
                path: 'meus-pedidos',
                canActivate: [requireRoles(Role.CLIENTE)],
                loadChildren: () =>
                    import('@features/order/order.routes').then((m) => m.orderMyOrdersRoutes),
            },
            {
                path: '**',
                loadComponent: () =>
                    import('@shared/ui/not-found/not-found').then((m) => m.NotFound),
            },
        ],
    },
];
