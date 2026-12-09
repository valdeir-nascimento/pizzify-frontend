import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { OrderView } from '../common/views';
import { OrdersGateway } from '../ports/orders.gateway';
import { GetOrderQuery } from './get-order.query';

@Injectable()
export class GetOrderUseCase implements UseCase<GetOrderQuery, OrderView> {
    private readonly gateway = inject(OrdersGateway);

    async execute(query: GetOrderQuery): Promise<Result<OrderView>> {
        return this.gateway.get(query.id);
    }
}
