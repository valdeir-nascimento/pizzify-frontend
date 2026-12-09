import { Money } from '../money';

describe('Money', () => {
    it('cria a partir de reais (double) e formata em BRL', () => {
        expect(Money.of(39.9).toReais()).toBe(39.9);
        expect(Money.of(39.9).format()).toContain('39,90');
        expect(Money.of(79.8).amountInCents).toBe(7980);
    });

    it('representa centavos e trata valor não finito como zero', () => {
        expect(Money.of(10.5).amountInCents).toBe(1050);
        expect(Money.of(Number.NaN).amountInCents).toBe(0);
        expect(Money.zero().format()).toContain('0,00');
    });
});
