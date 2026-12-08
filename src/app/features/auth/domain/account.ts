import { AccountId } from './account-id';
import { AccountRole } from './account-role';
import { AccountStatus } from './account-status';
import { DomainError } from './domain-error';
import { Email } from './email';

export class Account {
    private constructor(
        readonly id: AccountId,
        readonly loginIdentifier: Email,
        readonly roles: readonly AccountRole[],
        readonly status: AccountStatus,
        readonly createdAt: Date,
        readonly updatedAt: Date,
    ) {}

    static restore(
        id: string,
        loginIdentifier: string,
        roles: readonly AccountRole[],
        status: AccountStatus,
        createdAt: Date,
        updatedAt: Date,
    ): Account {
        if (roles.length === 0) {
            throw new DomainError('auth.account.roles.required', 'A conta deve ter ao menos um papel.', 'roles');
        }
        return new Account(
            AccountId.of(id),
            Email.of(loginIdentifier),
            [...roles],
            status,
            createdAt,
            updatedAt,
        );
    }

    isActive(): boolean {
        return this.status === AccountStatus.ATIVA;
    }
}
