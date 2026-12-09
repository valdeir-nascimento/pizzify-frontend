import { CategoryStatus } from '../domain/category-status';

const API_TO_STATUS: Readonly<Record<string, CategoryStatus>> = {
    ACTIVE: CategoryStatus.ATIVA,
    INACTIVE: CategoryStatus.INATIVA,
};

const STATUS_TO_API: Readonly<Record<CategoryStatus, string>> = {
    [CategoryStatus.ATIVA]: 'ACTIVE',
    [CategoryStatus.INATIVA]: 'INACTIVE',
};

export const CategoryStatusCodec = {
    toStatus(apiCode: string): CategoryStatus {
        const status = API_TO_STATUS[apiCode];
        if (!status) {
            throw new Error(`Situação de categoria desconhecida vinda da API: ${apiCode}`);
        }
        return status;
    },

    toApiStatus(status: CategoryStatus): string {
        return STATUS_TO_API[status];
    },
};
