import { DomainError } from './domain-error';

/** Value Object: identidade do exemplo. Nasce válido via `of()`. */
export class ExampleId {
    private constructor(readonly value: string) {}

    static of(value: string): ExampleId {
        const normalized = (value ?? '').trim();
        if (normalized.length === 0) {
            throw new DomainError('example.id.required', 'O identificador é obrigatório.', 'id');
        }
        return new ExampleId(normalized);
    }

    equals(other: ExampleId): boolean {
        return this.value === other.value;
    }
}
