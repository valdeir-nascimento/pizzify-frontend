import { Query } from '../common/use-case';

export class ListCustomersQuery implements Query {
    private constructor(
        readonly page: number,
        readonly size: number,
    ) {}

    static of(options?: { page?: number; size?: number }): ListCustomersQuery {
        return new ListCustomersQuery(options?.page ?? 0, options?.size ?? 20);
    }
}
