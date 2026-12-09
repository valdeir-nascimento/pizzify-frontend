import { MovementType } from '../domain/movement-type';
import { StockItemStatus } from '../domain/stock-item-status';
import { StockSituation } from '../domain/stock-situation';
import { UnitOfMeasure } from '../domain/unit-of-measure';

export type SituationTone = 'success' | 'warning' | 'danger';

const UNIT_LABELS: Readonly<Record<UnitOfMeasure, string>> = {
    [UnitOfMeasure.GRAMA]: 'Grama (g)',
    [UnitOfMeasure.QUILOGRAMA]: 'Quilograma (kg)',
    [UnitOfMeasure.MILILITRO]: 'Mililitro (ml)',
    [UnitOfMeasure.LITRO]: 'Litro (L)',
    [UnitOfMeasure.UNIDADE]: 'Unidade (un)',
};

const UNIT_ABBREV: Readonly<Record<UnitOfMeasure, string>> = {
    [UnitOfMeasure.GRAMA]: 'g',
    [UnitOfMeasure.QUILOGRAMA]: 'kg',
    [UnitOfMeasure.MILILITRO]: 'ml',
    [UnitOfMeasure.LITRO]: 'L',
    [UnitOfMeasure.UNIDADE]: 'un',
};

const MOVEMENT_LABELS: Readonly<Record<MovementType, string>> = {
    [MovementType.ENTRADA]: 'Entrada',
    [MovementType.SAIDA]: 'Saída',
    [MovementType.AJUSTE]: 'Ajuste',
    [MovementType.PERDA]: 'Perda',
};

const STATUS_LABELS: Readonly<Record<StockItemStatus, string>> = {
    [StockItemStatus.ATIVO]: 'Ativo',
    [StockItemStatus.INATIVO]: 'Inativo',
};

const SITUATION_LABELS: Readonly<Record<StockSituation, string>> = {
    [StockSituation.REPOR_JA]: 'Repor já',
    [StockSituation.BAIXO]: 'Baixo',
    [StockSituation.OK]: 'OK',
};

const SITUATION_TONES: Readonly<Record<StockSituation, SituationTone>> = {
    [StockSituation.REPOR_JA]: 'danger',
    [StockSituation.BAIXO]: 'warning',
    [StockSituation.OK]: 'success',
};

export function unitLabel(unit: UnitOfMeasure): string {
    return UNIT_LABELS[unit];
}

export function unitAbbrev(unit: UnitOfMeasure): string {
    return UNIT_ABBREV[unit];
}

export function movementTypeLabel(type: MovementType): string {
    return MOVEMENT_LABELS[type];
}

export function stockItemStatusLabel(status: StockItemStatus): string {
    return STATUS_LABELS[status];
}

export function situationLabel(situation: StockSituation): string {
    return SITUATION_LABELS[situation];
}

export function situationTone(situation: StockSituation): SituationTone {
    return SITUATION_TONES[situation];
}

export const UNIT_OPTIONS: readonly UnitOfMeasure[] = [
    UnitOfMeasure.GRAMA,
    UnitOfMeasure.QUILOGRAMA,
    UnitOfMeasure.MILILITRO,
    UnitOfMeasure.LITRO,
    UnitOfMeasure.UNIDADE,
];

/** Formata uma quantidade em pt-BR com até 3 casas (sem zeros à direita desnecessários). */
export function formatQuantity(value: number): string {
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(value);
}
