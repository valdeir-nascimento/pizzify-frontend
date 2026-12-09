import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { KitchenTicketView } from '../common/views';
import { KitchenGateway } from '../ports/kitchen.gateway';
import { GetTicketByOrderQuery } from './get-ticket-by-order.query';

@Injectable()
export class GetTicketByOrderUseCase implements UseCase<GetTicketByOrderQuery, KitchenTicketView> {
    private readonly gateway = inject(KitchenGateway);

    async execute(query: GetTicketByOrderQuery): Promise<Result<KitchenTicketView>> {
        return this.gateway.getByOrder(query.orderId);
    }
}
