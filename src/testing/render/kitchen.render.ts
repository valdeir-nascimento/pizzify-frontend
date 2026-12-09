import { Type } from '@angular/core';
import { render, RenderComponentOptions } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { KitchenGateway } from '@features/kitchen/application/ports/kitchen.gateway';
import { KitchenHttpGateway } from '@features/kitchen/infrastructure/kitchen-http.gateway';
import { ListProductionQueueUseCase } from '@features/kitchen/application/list-queue/list-queue.use-case';
import { GetTicketByOrderUseCase } from '@features/kitchen/application/get-ticket/get-ticket-by-order.use-case';
import { StartPreparationUseCase } from '@features/kitchen/application/start-preparation/start-preparation.use-case';
import { MarkReadyUseCase } from '@features/kitchen/application/mark-ready/mark-ready.use-case';
import { CancelTicketUseCase } from '@features/kitchen/application/cancel-ticket/cancel-ticket.use-case';

export const KITCHEN_BASE = 'http://localhost:8080';

function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({
        apiBaseUrl: KITCHEN_BASE,
        environmentName: 'test',
        requestTimeoutMs: 1000,
        featureFlags: {},
    });
    return store;
}

/** Providers da cozinha com gateway HTTP real sobre MSW (sem backend). */
export function kitchenProviders() {
    return [
        provideHttpClient(withFetch()),
        provideRouter([]),
        { provide: ConfigStore, useFactory: configuredStore },
        { provide: KitchenGateway, useClass: KitchenHttpGateway },
        ListProductionQueueUseCase,
        GetTicketByOrderUseCase,
        StartPreparationUseCase,
        MarkReadyUseCase,
        CancelTicketUseCase,
    ];
}

export function renderKitchenComponent<T>(component: Type<T>, options?: RenderComponentOptions<T>) {
    return render(component, {
        ...options,
        providers: [...kitchenProviders(), ...(options?.providers ?? [])],
    });
}
