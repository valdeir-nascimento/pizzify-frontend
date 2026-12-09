import { DomainError } from './domain-error';

export class Quantity {
    private constructor(readonly value: number) {}

    static of(raw: number | string | null | undefined): Quantity {
        if (raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '')) {
            throw new DomainError('order.item.quantity.required', 'Quantidade é obrigatória.', 'quantity');
        }
        const value = typeof raw === 'string' ? Number(raw.trim()) : raw;
        if (!Number.isInteger(value) || value < 1) {
            throw new DomainError(
                'order.item.quantity.invalid',
                'Quantidade deve ser um inteiro maior ou igual a 1.',
                'quantity',
            );
        }
        return new Quantity(value);
    }
}
