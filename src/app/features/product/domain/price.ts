import { DomainError } from './domain-error';

export class Price {
    private static readonly FORMATTER = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

    private constructor(readonly amountInCents: number) {}

    static of(raw: number | string | null | undefined): Price {
        if (raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '')) {
            throw new DomainError('product.price.required', 'Preço é obrigatório.', 'price');
        }
        const normalized = typeof raw === 'string' ? raw.trim().replace(',', '.') : raw;
        const value = Number(normalized);
        if (!Number.isFinite(value)) {
            throw new DomainError('product.price.invalid', 'Preço inválido.', 'price');
        }
        const cents = Math.round(value * 100);
        // Rejeita mais de duas casas decimais (ex.: 10.999).
        if (Math.abs(value * 100 - cents) > 1e-6) {
            throw new DomainError(
                'product.price.invalid',
                'Preço deve ter no máximo duas casas decimais.',
                'price',
            );
        }
        if (cents <= 0) {
            throw new DomainError('product.price.invalid', 'Preço deve ser maior que zero.', 'price');
        }
        return new Price(cents);
    }

    toReais(): number {
        return this.amountInCents / 100;
    }

    /** Formata em pt-BR, ex.: "R$ 39,90". */
    format(): string {
        return Price.FORMATTER.format(this.toReais());
    }
}
