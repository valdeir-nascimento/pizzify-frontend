import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { ConsumptionView } from '../common/views';
import { InventoryConsumptionGateway } from '../ports/inventory-consumption.gateway';
import { ConsumeStockCommand } from './consume-stock.command';

@Injectable()
export class ConsumeStockUseCase implements UseCase<ConsumeStockCommand, ConsumptionView> {
    private readonly gateway = inject(InventoryConsumptionGateway);

    async execute(command: ConsumeStockCommand): Promise<Result<ConsumptionView>> {
        return this.gateway.registerConsumption(command.orderId);
    }
}
