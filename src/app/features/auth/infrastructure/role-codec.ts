import { AccountRole } from '../domain/account-role';
import { AccountStatus } from '../domain/account-status';

const API_TO_ROLE: Readonly<Record<string, AccountRole>> = {
    CUSTOMER: AccountRole.CLIENTE,
    ATTENDANT: AccountRole.ATENDENTE,
    KITCHEN: AccountRole.COZINHA,
    DELIVERY: AccountRole.ENTREGADOR,
    MANAGER: AccountRole.GERENTE,
    ADMIN: AccountRole.ADMINISTRADOR,
};

const ROLE_TO_API: Readonly<Record<AccountRole, string>> = {
    [AccountRole.CLIENTE]: 'CUSTOMER',
    [AccountRole.ATENDENTE]: 'ATTENDANT',
    [AccountRole.COZINHA]: 'KITCHEN',
    [AccountRole.ENTREGADOR]: 'DELIVERY',
    [AccountRole.GERENTE]: 'MANAGER',
    [AccountRole.ADMINISTRADOR]: 'ADMIN',
};

const API_TO_STATUS: Readonly<Record<string, AccountStatus>> = {
    ACTIVE: AccountStatus.ATIVA,
    INACTIVE: AccountStatus.INATIVA,
};

const STATUS_TO_API: Readonly<Record<AccountStatus, string>> = {
    [AccountStatus.ATIVA]: 'ACTIVE',
    [AccountStatus.INATIVA]: 'INACTIVE',
};

export const RoleCodec = {
    toRole(apiCode: string): AccountRole {
        const role = API_TO_ROLE[apiCode];
        if (!role) {
            throw new Error(`Papel desconhecido vindo da API: ${apiCode}`);
        }
        return role;
    },

    toRoles(apiCodes: readonly string[]): AccountRole[] {
        return apiCodes.map((code) => RoleCodec.toRole(code));
    },

    toApiRole(role: AccountRole): string {
        return ROLE_TO_API[role];
    },

    toStatus(apiCode: string): AccountStatus {
        const status = API_TO_STATUS[apiCode];
        if (!status) {
            throw new Error(`Status desconhecido vindo da API: ${apiCode}`);
        }
        return status;
    },

    toApiStatus(status: AccountStatus): string {
        return STATUS_TO_API[status];
    },
};
