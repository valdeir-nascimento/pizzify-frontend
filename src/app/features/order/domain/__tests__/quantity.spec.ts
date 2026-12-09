import { DomainError } from '../domain-error';
import { Quantity } from '../quantity';

describe('Quantity', () => {
    it('aceita inteiro >= 1 (número e string)', () => {
        expect(Quantity.of(1).value).toBe(1);
        expect(Quantity.of('3').value).toBe(3);
    });

    it('rejeita vazio como obrigatório', () => {
        expect(() => Quantity.of('')).toThrowError(DomainError);
        try {
            Quantity.of(null);
        } catch (e) {
            expect((e as DomainError).code).toBe('order.item.quantity.required');
            expect((e as DomainError).field).toBe('quantity');
        }
    });

    it('rejeita zero, negativo e fracionário', () => {
        for (const raw of [0, -1, 1.5, 'abc']) {
            try {
                Quantity.of(raw);
                throw new Error(`deveria rejeitar ${raw}`);
            } catch (e) {
                expect((e as DomainError).code).toBe('order.item.quantity.invalid');
            }
        }
    });
});
