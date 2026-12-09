import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { OrderView } from '../common/views';
import { OrdersGateway } from '../ports/orders.gateway';
import { CancelOrderCommand } from './cancel-order.command';

@Injectable()
export class CancelOrderUseCase implements UseCase<CancelOrderCommand, OrderView> {
    private readonly gateway = inject(OrdersGateway);

    async execute(command: CancelOrderCommand): Promise<Result<OrderView>> {
        return this.gateway.cancel(command.id);
    }
}
