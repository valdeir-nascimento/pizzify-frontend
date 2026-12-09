import { CategoryStatus } from '../../domain/category-status';
import { Query } from '../common/use-case';

export class ListCategoriesQuery implements Query {
    private constructor(
        readonly status: CategoryStatus | null,
        readonly page: number,
        readonly size: number,
    ) {}

    static of(options?: { status?: CategoryStatus; page?: number; size?: number }): ListCategoriesQuery {
        return new ListCategoriesQuery(options?.status ?? null, options?.page ?? 0, options?.size ?? 20);
    }
}
