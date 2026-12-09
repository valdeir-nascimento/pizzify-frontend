export class Money {
    private static readonly FORMATTER = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

    private constructor(readonly amountInCents: number) {}

    static of(reais: number): Money {
        const value = Number.isFinite(reais) ? reais : 0;
        return new Money(Math.round(value * 100));
    }

    static zero(): Money {
        return new Money(0);
    }

    toReais(): number {
        return this.amountInCents / 100;
    }

    format(): string {
        return Money.FORMATTER.format(this.toReais());
    }
}
