import { DomainError } from './domain-error';

export class CategoryId {
    private constructor(readonly value: string) {}

    static of(raw: string): CategoryId {
        const value = (raw ?? '').trim();
        if (value.length === 0) {
            throw new DomainError('category.id.required', 'Categoria é obrigatória.', 'categoryId');
        }
        return new CategoryId(value);
    }
}
