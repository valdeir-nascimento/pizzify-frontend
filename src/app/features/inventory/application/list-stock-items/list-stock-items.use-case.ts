import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { StockItemPageView } from '../common/views';
import { InventoryGateway } from '../ports/inventory.gateway';
import { ListStockItemsQuery } from './list-stock-items.query';

@Injectable()
export class ListStockItemsUseCase implements UseCase<ListStockItemsQuery, StockItemPageView> {
    private readonly gateway = inject(InventoryGateway);

    async execute(query: ListStockItemsQuery): Promise<Result<StockItemPageView>> {
        return this.gateway.listStockItems(query);
    }
}
