import { StockItemStatus } from '../domain/stock-item-status';

const API_TO_STATUS: Readonly<Record<string, StockItemStatus>> = {
    ACTIVE: StockItemStatus.ATIVO,
    INACTIVE: StockItemStatus.INATIVO,
};

const STATUS_TO_API: Readonly<Record<StockItemStatus, string>> = {
    [StockItemStatus.ATIVO]: 'ACTIVE',
    [StockItemStatus.INATIVO]: 'INACTIVE',
};

export const StockItemStatusCodec = {
    toStatus(apiCode: string): StockItemStatus {
        const status = API_TO_STATUS[apiCode];
        if (!status) {
            throw new Error(`Status de insumo desconhecido vindo da API: ${apiCode}`);
        }
        return status;
    },

    toApiStatus(status: StockItemStatus): string {
        return STATUS_TO_API[status];
    },
};
