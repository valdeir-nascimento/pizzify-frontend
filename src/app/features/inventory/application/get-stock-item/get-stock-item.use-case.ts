import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { StockItemView } from '../common/views';
import { InventoryGateway } from '../ports/inventory.gateway';
import { GetStockItemQuery } from './get-stock-item.query';

@Injectable()
export class GetStockItemUseCase implements UseCase<GetStockItemQuery, StockItemView> {
    private readonly gateway = inject(InventoryGateway);

    async execute(query: GetStockItemQuery): Promise<Result<StockItemView>> {
        return this.gateway.getStockItem(query.id);
    }
}
