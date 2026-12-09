import { DomainError } from './domain-error';

export class CustomerName {
    private static readonly MIN = 2;
    private static readonly MAX = 150;

    private constructor(readonly value: string) {}

    static of(raw: string): CustomerName {
        const value = (raw ?? '').trim();
        if (value.length === 0) {
            throw new DomainError('customer.name.required', 'Nome é obrigatório.', 'name');
        }
        if (value.length < CustomerName.MIN || value.length > CustomerName.MAX) {
            throw new DomainError(
                'customer.name.length',
                `Nome deve ter entre ${CustomerName.MIN} e ${CustomerName.MAX} caracteres.`,
                'name',
            );
        }
        return new CustomerName(value);
    }
}
