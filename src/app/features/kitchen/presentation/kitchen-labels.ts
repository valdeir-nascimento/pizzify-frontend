import { ProductionStatus } from '../domain/production-status';

export type StatusTone = 'neutral' | 'warning' | 'success' | 'danger';

const STATUS_LABELS: Readonly<Record<ProductionStatus, string>> = {
    [ProductionStatus.NA_FILA]: 'Na fila',
    [ProductionStatus.NO_FORNO]: 'No forno',
    [ProductionStatus.PRONTA]: 'Pronta',
    [ProductionStatus.CANCELADA]: 'Cancelada',
};

const STATUS_TONES: Readonly<Record<ProductionStatus, StatusTone>> = {
    [ProductionStatus.NA_FILA]: 'neutral',
    [ProductionStatus.NO_FORNO]: 'warning',
    [ProductionStatus.PRONTA]: 'success',
    [ProductionStatus.CANCELADA]: 'danger',
};

export function productionStatusLabel(status: ProductionStatus): string {
    return STATUS_LABELS[status];
}

export function productionStatusTone(status: ProductionStatus): StatusTone {
    return STATUS_TONES[status];
}

export const STATUS_FILTER_OPTIONS: readonly ProductionStatus[] = [
    ProductionStatus.NA_FILA,
    ProductionStatus.NO_FORNO,
    ProductionStatus.PRONTA,
];
