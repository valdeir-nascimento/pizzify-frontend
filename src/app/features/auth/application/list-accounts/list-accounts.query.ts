import { AccountRole } from '../../domain/account-role';
import { AccountStatus } from '../../domain/account-status';
import { Query } from '../common/use-case';

export class ListAccountsQuery implements Query {
    private constructor(
        readonly role: AccountRole | null,
        readonly status: AccountStatus | null,
        readonly page: number,
        readonly size: number,
    ) {}

    static of(options?: {
        role?: AccountRole | null;
        status?: AccountStatus | null;
        page?: number;
        size?: number;
    }): ListAccountsQuery {
        return new ListAccountsQuery(
            options?.role ?? null,
            options?.status ?? null,
            options?.page ?? 0,
            options?.size ?? 20,
        );
    }
}
