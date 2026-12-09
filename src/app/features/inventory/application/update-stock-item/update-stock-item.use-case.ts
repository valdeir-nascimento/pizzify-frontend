import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { DomainError } from '../../domain/domain-error';
import { Quantity } from '../../domain/quantity';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { StockItemView } from '../common/views';
import { InventoryGateway, StockItemInput } from '../ports/inventory.gateway';
import { UpdateStockItemCommand } from './update-stock-item.command';

@Injectable()
export class UpdateStockItemUseCase implements UseCase<UpdateStockItemCommand, StockItemView> {
    private readonly gateway = inject(InventoryGateway);

    async execute(command: UpdateStockItemCommand): Promise<Result<StockItemView>> {
        const built = captureDomainErrors<StockItemInput>(() => {
            const name = command.name.trim();
            if (!name) {
                throw new DomainError('inventory.validation_failed', 'Nome é obrigatório.', 'name');
            }
            return { name, unit: command.unit, minimumQuantity: Quantity.ofNonNegative(command.minimumQuantity).value };
        });
        if (built.isFailure()) {
            return Result.failure<StockItemView>(built.notification());
        }
        return this.gateway.updateStockItem(command.id, built.value());
    }
}
