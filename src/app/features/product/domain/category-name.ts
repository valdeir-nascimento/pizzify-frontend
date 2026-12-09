import { DomainError } from './domain-error';

export class CategoryName {
    private static readonly MIN = 2;
    private static readonly MAX = 60;

    private constructor(readonly value: string) {}

    static of(raw: string): CategoryName {
        const value = (raw ?? '').trim();
        if (value.length === 0) {
            throw new DomainError('category.name.required', 'Nome é obrigatório.', 'name');
        }
        if (value.length < CategoryName.MIN || value.length > CategoryName.MAX) {
            throw new DomainError(
                'category.name.length',
                `Nome deve ter entre ${CategoryName.MIN} e ${CategoryName.MAX} caracteres.`,
                'name',
            );
        }
        return new CategoryName(value);
    }
}
