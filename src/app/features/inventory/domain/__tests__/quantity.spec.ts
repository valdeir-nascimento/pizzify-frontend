import { describe, expect, it } from 'vitest';
import { Quantity } from '../quantity';
import { DomainError } from '../domain-error';

describe('Quantity', () => {
    it('aceita número positivo com até 3 casas em of()', () => {
        expect(Quantity.of(2.5).value).toBe(2.5);
        expect(Quantity.of('1,250').value).toBe(1.25);
        expect(Quantity.of(10).value).toBe(10);
    });

    it('recusa zero e negativo em of()', () => {
        expect(() => Quantity.of(0)).toThrow(DomainError);
        expect(() => Quantity.of(-1)).toThrow(DomainError);
    });

    it('recusa vazio/nulo em of()', () => {
        expect(() => Quantity.of('')).toThrow(DomainError);
        expect(() => Quantity.of(null)).toThrow(DomainError);
        expect(() => Quantity.of(undefined)).toThrow(DomainError);
    });

    it('recusa mais de 3 casas decimais', () => {
        expect(() => Quantity.of(1.2345)).toThrow(DomainError);
    });

    it('ofNonNegative aceita zero mas recusa negativo', () => {
        expect(Quantity.ofNonNegative(0).value).toBe(0);
        expect(() => Quantity.ofNonNegative(-0.5)).toThrow(DomainError);
    });
});
