import { DomainError } from './domain-error';

export class ProductDescription {
    private static readonly MAX = 500;

    private constructor(readonly value: string | null) {}

    /** Opcional: vazio vira `null`; acima do limite é inválido. */
    static of(raw: string | null | undefined): ProductDescription {
        const value = (raw ?? '').trim();
        if (value.length === 0) {
            return new ProductDescription(null);
        }
        if (value.length > ProductDescription.MAX) {
            throw new DomainError(
                'product.description.length',
                `Descrição deve ter no máximo ${ProductDescription.MAX} caracteres.`,
                'description',
            );
        }
        return new ProductDescription(value);
    }
}
