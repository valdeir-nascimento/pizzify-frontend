import { Price } from '../price';
import { DomainError } from '../domain-error';

describe('Price (VO)', () => {
    it('aceita número com 2 casas e formata em R$', () => {
        const price = Price.of(39.9);
        expect(price.amountInCents).toBe(3990);
        expect(price.toReais()).toBe(39.9);
        expect(price.format()).toContain('39,90');
        expect(price.format()).toContain('R$');
    });

    it('aceita string com vírgula', () => {
        expect(Price.of('39,90').amountInCents).toBe(3990);
    });

    it('aceita string com ponto', () => {
        expect(Price.of('10.5').amountInCents).toBe(1050);
    });

    it('rejeita zero e negativo', () => {
        expect(() => Price.of(0)).toThrow(/maior que zero/);
        expect(() => Price.of(-5)).toThrow(/maior que zero/);
    });

    it('rejeita mais de duas casas decimais', () => {
        expect(() => Price.of(10.999)).toThrow(/duas casas/);
    });

    it('rejeita vazio/não numérico', () => {
        expect(() => Price.of('')).toThrow(DomainError);
        expect(() => Price.of('abc')).toThrow(/inválido/);
    });

    it('erros carregam o campo price', () => {
        try {
            Price.of(0);
        } catch (error) {
            expect((error as DomainError).field).toBe('price');
        }
    });
});
