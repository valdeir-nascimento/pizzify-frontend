import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { OrderPageView } from '../common/views';
import { OrdersGateway } from '../ports/orders.gateway';
import { ListOrdersQuery } from './list-orders.query';

@Injectable()
export class ListOrdersUseCase implements UseCase<ListOrdersQuery, OrderPageView> {
    private readonly gateway = inject(OrdersGateway);

    async execute(query: ListOrdersQuery): Promise<Result<OrderPageView>> {
        return this.gateway.list(query);
    }
}
