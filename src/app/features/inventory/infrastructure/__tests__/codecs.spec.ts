import { describe, expect, it } from 'vitest';
import { UnitOfMeasure } from '../../domain/unit-of-measure';
import { MovementType } from '../../domain/movement-type';
import { StockItemStatus } from '../../domain/stock-item-status';
import { UnitOfMeasureCodec } from '../unit-of-measure-codec';
import { MovementTypeCodec } from '../movement-type-codec';
import { StockItemStatusCodec } from '../stock-item-status-codec';

describe('UnitOfMeasureCodec', () => {
    it('traduz EN→PT e PT→EN', () => {
        expect(UnitOfMeasureCodec.toUnit('KILOGRAM')).toBe(UnitOfMeasure.QUILOGRAMA);
        expect(UnitOfMeasureCodec.toApiUnit(UnitOfMeasure.LITRO)).toBe('LITER');
    });

    it('expõe abreviação de exibição', () => {
        expect(UnitOfMeasureCodec.abbrev(UnitOfMeasure.GRAMA)).toBe('g');
        expect(UnitOfMeasureCodec.abbrev(UnitOfMeasure.UNIDADE)).toBe('un');
    });

    it('lança em código desconhecido', () => {
        expect(() => UnitOfMeasureCodec.toUnit('TON')).toThrow();
    });
});

describe('MovementTypeCodec', () => {
    it('traduz EN↔PT incluindo ajuste', () => {
        expect(MovementTypeCodec.toType('ISSUE')).toBe(MovementType.SAIDA);
        expect(MovementTypeCodec.toType('ADJUSTMENT')).toBe(MovementType.AJUSTE);
        expect(MovementTypeCodec.toApiType(MovementType.ENTRADA)).toBe('ENTRY');
    });
});

describe('StockItemStatusCodec', () => {
    it('traduz EN↔PT', () => {
        expect(StockItemStatusCodec.toStatus('ACTIVE')).toBe(StockItemStatus.ATIVO);
        expect(StockItemStatusCodec.toApiStatus(StockItemStatus.INATIVO)).toBe('INACTIVE');
    });
});
