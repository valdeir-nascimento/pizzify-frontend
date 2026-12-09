import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { LowStockView } from '../common/views';
import { InventoryGateway } from '../ports/inventory.gateway';

@Injectable()
export class ListLowStockUseCase implements UseCase<void, readonly LowStockView[]> {
    private readonly gateway = inject(InventoryGateway);

    async execute(): Promise<Result<readonly LowStockView[]>> {
        return this.gateway.listLowStock();
    }
}
