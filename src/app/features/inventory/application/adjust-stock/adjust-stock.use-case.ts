import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { Quantity } from '../../domain/quantity';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { MovementView } from '../common/views';
import { AdjustInput, InventoryGateway } from '../ports/inventory.gateway';
import { AdjustStockCommand } from './adjust-stock.command';

@Injectable()
export class AdjustStockUseCase implements UseCase<AdjustStockCommand, MovementView> {
    private readonly gateway = inject(InventoryGateway);

    async execute(command: AdjustStockCommand): Promise<Result<MovementView>> {
        const built = captureDomainErrors<AdjustInput>(() => ({
            countedQuantity: Quantity.ofNonNegative(command.countedQuantity).value,
            reason: command.reason,
        }));
        if (built.isFailure()) {
            return Result.failure<MovementView>(built.notification());
        }
        return this.gateway.adjustStock(command.id, built.value());
    }
}
