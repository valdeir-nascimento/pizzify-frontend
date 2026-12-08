import { DomainError } from './domain-error';

export class AccountId {
    private constructor(readonly value: string) {}

    static of(raw: string): AccountId {
        const normalized = (raw ?? '').trim();
        if (normalized.length === 0) {
            throw new DomainError('auth.account.id.required', 'Identificador ausente.', 'id');
        }
        return new AccountId(normalized);
    }

    equals(other: AccountId): boolean {
        return this.value === other.value;
    }
}
