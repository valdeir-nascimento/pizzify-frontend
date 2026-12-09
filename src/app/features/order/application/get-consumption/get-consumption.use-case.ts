import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { ConsumptionView } from '../common/views';
import { InventoryConsumptionGateway } from '../ports/inventory-consumption.gateway';
import { GetConsumptionQuery } from './get-consumption.query';

@Injectable()
export class GetConsumptionUseCase implements UseCase<GetConsumptionQuery, ConsumptionView | null> {
    private readonly gateway = inject(InventoryConsumptionGateway);

    async execute(query: GetConsumptionQuery): Promise<Result<ConsumptionView | null>> {
        return this.gateway.getByOrder(query.orderId);
    }
}
