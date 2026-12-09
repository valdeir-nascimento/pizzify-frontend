import { OrderStatus } from '../../domain/order-status';
import { Query } from '../common/use-case';

export class ListOrdersQuery implements Query {
    private constructor(
        readonly customerId: string | null,
        readonly status: OrderStatus | null,
        readonly page: number,
        readonly size: number,
    ) {}

    static of(options?: {
        customerId?: string;
        status?: OrderStatus;
        page?: number;
        size?: number;
    }): ListOrdersQuery {
        return new ListOrdersQuery(
            options?.customerId ?? null,
            options?.status ?? null,
            options?.page ?? 0,
            options?.size ?? 20,
        );
    }
}
