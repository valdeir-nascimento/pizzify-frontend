import { DomainError } from './domain-error';

export class ProductName {
    private static readonly MIN = 2;
    private static readonly MAX = 120;

    private constructor(readonly value: string) {}

    static of(raw: string): ProductName {
        const value = (raw ?? '').trim();
        if (value.length === 0) {
            throw new DomainError('product.name.required', 'Nome é obrigatório.', 'name');
        }
        if (value.length < ProductName.MIN || value.length > ProductName.MAX) {
            throw new DomainError(
                'product.name.length',
                `Nome deve ter entre ${ProductName.MIN} e ${ProductName.MAX} caracteres.`,
                'name',
            );
        }
        return new ProductName(value);
    }
}
