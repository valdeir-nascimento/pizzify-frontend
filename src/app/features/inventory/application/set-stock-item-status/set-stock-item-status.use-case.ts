import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { StockItemView } from '../common/views';
import { InventoryGateway } from '../ports/inventory.gateway';
import { SetStockItemStatusCommand } from './set-stock-item-status.command';

@Injectable()
export class SetStockItemStatusUseCase implements UseCase<SetStockItemStatusCommand, StockItemView> {
    private readonly gateway = inject(InventoryGateway);

    async execute(command: SetStockItemStatusCommand): Promise<Result<StockItemView>> {
        return this.gateway.setStatus(command.id, command.target);
    }
}
