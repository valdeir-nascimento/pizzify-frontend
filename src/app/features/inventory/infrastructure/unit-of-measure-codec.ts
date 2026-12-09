import { UnitOfMeasure } from '../domain/unit-of-measure';

const API_TO_UNIT: Readonly<Record<string, UnitOfMeasure>> = {
    GRAM: UnitOfMeasure.GRAMA,
    KILOGRAM: UnitOfMeasure.QUILOGRAMA,
    MILLILITER: UnitOfMeasure.MILILITRO,
    LITER: UnitOfMeasure.LITRO,
    UNIT: UnitOfMeasure.UNIDADE,
};

const UNIT_TO_API: Readonly<Record<UnitOfMeasure, string>> = {
    [UnitOfMeasure.GRAMA]: 'GRAM',
    [UnitOfMeasure.QUILOGRAMA]: 'KILOGRAM',
    [UnitOfMeasure.MILILITRO]: 'MILLILITER',
    [UnitOfMeasure.LITRO]: 'LITER',
    [UnitOfMeasure.UNIDADE]: 'UNIT',
};

const UNIT_ABBREV: Readonly<Record<UnitOfMeasure, string>> = {
    [UnitOfMeasure.GRAMA]: 'g',
    [UnitOfMeasure.QUILOGRAMA]: 'kg',
    [UnitOfMeasure.MILILITRO]: 'ml',
    [UnitOfMeasure.LITRO]: 'L',
    [UnitOfMeasure.UNIDADE]: 'un',
};

export const UnitOfMeasureCodec = {
    toUnit(apiCode: string): UnitOfMeasure {
        const unit = API_TO_UNIT[apiCode];
        if (!unit) {
            throw new Error(`Unidade de medida desconhecida vinda da API: ${apiCode}`);
        }
        return unit;
    },

    toApiUnit(unit: UnitOfMeasure): string {
        return UNIT_TO_API[unit];
    },

    abbrev(unit: UnitOfMeasure): string {
        return UNIT_ABBREV[unit];
    },
};
