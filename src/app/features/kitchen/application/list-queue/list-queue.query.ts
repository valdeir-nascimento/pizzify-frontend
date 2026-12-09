import { ProductionStatus } from '../../domain/production-status';
import { Query } from '../common/use-case';

export class ListProductionQueueQuery implements Query {
    private constructor(
        readonly status: ProductionStatus | null,
        readonly page: number,
        readonly size: number,
    ) {}

    static of(options?: { status?: ProductionStatus; page?: number; size?: number }): ListProductionQueueQuery {
        return new ListProductionQueueQuery(
            options?.status ?? null,
            options?.page ?? 0,
            options?.size ?? 100,
        );
    }
}
