import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { OrderDraft } from '../../domain/place-order';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { OrderView } from '../common/views';
import { OrdersGateway } from '../ports/orders.gateway';
import { PlaceOrderCommand } from './place-order.command';

@Injectable()
export class PlaceOrderUseCase implements UseCase<PlaceOrderCommand, OrderView> {
    private readonly gateway = inject(OrdersGateway);

    async execute(command: PlaceOrderCommand): Promise<Result<OrderView>> {
        const validated = captureDomainErrors(() => OrderDraft.of(command.input));
        if (validated.isFailure()) {
            return Result.failure<OrderView>(validated.notification());
        }
        return this.gateway.place(validated.value());
    }
}
