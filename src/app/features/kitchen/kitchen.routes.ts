import { Routes } from '@angular/router';
import { KitchenGateway } from './application/ports/kitchen.gateway';
import { KitchenHttpGateway } from './infrastructure/kitchen-http.gateway';
import { ListProductionQueueUseCase } from './application/list-queue/list-queue.use-case';
import { GetTicketByOrderUseCase } from './application/get-ticket/get-ticket-by-order.use-case';
import { StartPreparationUseCase } from './application/start-preparation/start-preparation.use-case';
import { MarkReadyUseCase } from './application/mark-ready/mark-ready.use-case';
import { CancelTicketUseCase } from './application/cancel-ticket/cancel-ticket.use-case';

const kitchenProviders = [
    { provide: KitchenGateway, useClass: KitchenHttpGateway },
    ListProductionQueueUseCase,
    GetTicketByOrderUseCase,
    StartPreparationUseCase,
    MarkReadyUseCase,
    CancelTicketUseCase,
];

export const kitchenAdminRoutes: Routes = [
    {
        path: '',
        providers: kitchenProviders,
        loadComponent: () =>
            import('./presentation/kitchen-page/kitchen-page').then((m) => m.KitchenPage),
    },
];
