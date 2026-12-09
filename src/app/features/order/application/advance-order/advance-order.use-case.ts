import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { OrderView } from '../common/views';
import { OrdersGateway } from '../ports/orders.gateway';
import { AdvanceOrderCommand } from './advance-order.command';

@Injectable()
export class AdvanceOrderUseCase implements UseCase<AdvanceOrderCommand, OrderView> {
    private readonly gateway = inject(OrdersGateway);

    async execute(command: AdvanceOrderCommand): Promise<Result<OrderView>> {
        return this.gateway.advance(command.id);
    }
}
