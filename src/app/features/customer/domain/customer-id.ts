import { DomainError } from './domain-error';

export class CustomerId {
    private constructor(readonly value: string) {}

    static of(raw: string): CustomerId {
        const normalized = (raw ?? '').trim();
        if (normalized.length === 0) {
            throw new DomainError('customer.id.required', 'Identificador ausente.', 'id');
        }
        return new CustomerId(normalized);
    }

    equals(other: CustomerId): boolean {
        return this.value === other.value;
    }
}
