import { StockItemStatus } from '../../domain/stock-item-status';
import { Query } from '../common/use-case';

export class ListStockItemsQuery implements Query {
    private constructor(
        readonly status: StockItemStatus | null,
        readonly name: string | null,
        readonly page: number,
        readonly size: number,
    ) {}

    static of(options?: {
        status?: StockItemStatus;
        name?: string;
        page?: number;
        size?: number;
    }): ListStockItemsQuery {
        const name = options?.name?.trim();
        return new ListStockItemsQuery(
            options?.status ?? null,
            name ? name : null,
            options?.page ?? 0,
            options?.size ?? 100,
        );
    }
}
