import { Role } from '@core/auth/role';
import { AccountRole } from '../domain/account-role';

export const RoleBridge = {
    toCoreRole(role: AccountRole): Role {
        return Role[role as keyof typeof Role];
    },

    toCoreRoles(roles: readonly AccountRole[]): Role[] {
        return roles.map((role) => RoleBridge.toCoreRole(role));
    },

    toAccountRole(role: Role): AccountRole {
        return AccountRole[role as keyof typeof AccountRole];
    },
};
