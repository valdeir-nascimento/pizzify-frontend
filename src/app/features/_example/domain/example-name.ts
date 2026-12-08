import { DomainError } from './domain-error';

/** Value Object: nome do exemplo (igualdade por valor, imutável). */
export class ExampleName {
    private static readonly MIN = 2;
    private static readonly MAX = 80;

    private constructor(readonly value: string) {}

    static of(value: string): ExampleName {
        const normalized = (value ?? '').trim();
        if (normalized.length < ExampleName.MIN) {
            throw new DomainError(
                'example.name.invalid',
                `O nome deve ter ao menos ${ExampleName.MIN} caracteres.`,
                'name',
            );
        }
        if (normalized.length > ExampleName.MAX) {
            throw new DomainError(
                'example.name.tooLong',
                `O nome deve ter no máximo ${ExampleName.MAX} caracteres.`,
                'name',
            );
        }
        return new ExampleName(normalized);
    }

    equals(other: ExampleName): boolean {
        return this.value === other.value;
    }
}
