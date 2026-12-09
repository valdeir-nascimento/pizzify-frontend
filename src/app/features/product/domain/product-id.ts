import { DomainError } from './domain-error';

export class ProductId {
    private constructor(readonly value: string) {}

    static of(raw: string): ProductId {
        const value = (raw ?? '').trim();
        if (value.length === 0) {
            throw new DomainError('product.id.required', 'Produto é obrigatório.', 'id');
        }
        return new ProductId(value);
    }
}
