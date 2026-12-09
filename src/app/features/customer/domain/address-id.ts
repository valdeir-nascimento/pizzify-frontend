import { DomainError } from './domain-error';

export class AddressId {
    private constructor(readonly value: string) {}

    static of(raw: string): AddressId {
        const normalized = (raw ?? '').trim();
        if (normalized.length === 0) {
            throw new DomainError('address.id.required', 'Identificador do endereço ausente.', 'id');
        }
        return new AddressId(normalized);
    }

    equals(other: AddressId): boolean {
        return this.value === other.value;
    }
}
