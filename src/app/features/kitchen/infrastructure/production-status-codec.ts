import { ProductionStatus } from '../domain/production-status';

const API_TO_STATUS: Readonly<Record<string, ProductionStatus>> = {
    QUEUED: ProductionStatus.NA_FILA,
    IN_PROGRESS: ProductionStatus.NO_FORNO,
    READY: ProductionStatus.PRONTA,
    CANCELLED: ProductionStatus.CANCELADA,
};

const STATUS_TO_API: Readonly<Record<ProductionStatus, string>> = {
    [ProductionStatus.NA_FILA]: 'QUEUED',
    [ProductionStatus.NO_FORNO]: 'IN_PROGRESS',
    [ProductionStatus.PRONTA]: 'READY',
    [ProductionStatus.CANCELADA]: 'CANCELLED',
};

export const ProductionStatusCodec = {
    toStatus(apiCode: string): ProductionStatus {
        const status = API_TO_STATUS[apiCode];
        if (!status) {
            throw new Error(`Status de produção desconhecido vindo da API: ${apiCode}`);
        }
        return status;
    },

    toApiStatus(status: ProductionStatus): string {
        return STATUS_TO_API[status];
    },
};
