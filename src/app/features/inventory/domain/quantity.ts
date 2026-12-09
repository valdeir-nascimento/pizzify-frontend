import { DomainError } from './domain-error';

const MAX_SCALE = 3;

type RawQuantity = number | string | null | undefined;

/**
 * VO de quantidade de estoque (decimal, até 3 casas). Usado apenas na ENTRADA manual:
 * `of` exige > 0 (movimentação/ficha) e `ofNonNegative` exige ≥ 0 (mínimo/ajuste).
 * Os valores LIDOS do backend (saldo, histórico, consumo) não passam por aqui e podem
 * ser negativos (ruptura) — a formatação de exibição é utilitário à parte.
 */
export class Quantity {
    private constructor(readonly value: number) {}

    static of(raw: RawQuantity): Quantity {
        const value = Quantity.parse(raw);
        if (value <= 0) {
            throw new DomainError(
                'inventory.movement.quantity.invalid',
                'Quantidade deve ser maior que zero.',
                'quantity',
            );
        }
        return new Quantity(value);
    }

    static ofNonNegative(raw: RawQuantity): Quantity {
        const value = Quantity.parse(raw);
        if (value < 0) {
            throw new DomainError(
                'inventory.movement.quantity.invalid',
                'Quantidade não pode ser negativa.',
                'quantity',
            );
        }
        return new Quantity(value);
    }

    private static parse(raw: RawQuantity): number {
        if (raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '')) {
            throw new DomainError(
                'inventory.movement.quantity.invalid',
                'Quantidade é obrigatória.',
                'quantity',
            );
        }
        const value = typeof raw === 'string' ? Number(raw.trim().replace(',', '.')) : raw;
        if (!Number.isFinite(value)) {
            throw new DomainError(
                'inventory.movement.quantity.invalid',
                'Quantidade inválida.',
                'quantity',
            );
        }
        const scaled = value * 10 ** MAX_SCALE;
        if (Math.abs(scaled - Math.round(scaled)) > 1e-6) {
            throw new DomainError(
                'inventory.movement.quantity.invalid',
                'Quantidade admite no máximo 3 casas decimais.',
                'quantity',
            );
        }
        return value;
    }
}
