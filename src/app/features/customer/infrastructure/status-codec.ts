import { CustomerStatus } from '../domain/customer-status';

const API_TO_STATUS: Readonly<Record<string, CustomerStatus>> = {
    ACTIVE: CustomerStatus.ATIVO,
    INACTIVE: CustomerStatus.INATIVO,
};

const STATUS_TO_API: Readonly<Record<CustomerStatus, string>> = {
    [CustomerStatus.ATIVO]: 'ACTIVE',
    [CustomerStatus.INATIVO]: 'INACTIVE',
};

export const StatusCodec = {
    toStatus(apiCode: string): CustomerStatus {
        const status = API_TO_STATUS[apiCode];
        if (!status) {
            throw new Error(`Status desconhecido vindo da API: ${apiCode}`);
        }
        return status;
    },

    toApiStatus(status: CustomerStatus): string {
        return STATUS_TO_API[status];
    },
};
