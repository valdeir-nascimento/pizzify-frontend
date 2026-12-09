import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { KitchenQueuePageView } from '../common/views';
import { KitchenGateway } from '../ports/kitchen.gateway';
import { ListProductionQueueQuery } from './list-queue.query';

@Injectable()
export class ListProductionQueueUseCase implements UseCase<ListProductionQueueQuery, KitchenQueuePageView> {
    private readonly gateway = inject(KitchenGateway);

    async execute(query: ListProductionQueueQuery): Promise<Result<KitchenQueuePageView>> {
        return this.gateway.queue(query);
    }
}
