import { AccountRole } from '../../domain/account-role';
import { AccountStatus } from '../../domain/account-status';

export interface SessionView {
    readonly accessToken: string;
    readonly expiresAt: Date;
    readonly roles: readonly AccountRole[];
    readonly subject: string;
}

export interface AccountView {
    readonly id: string;
    readonly loginIdentifier: string;
    readonly roles: readonly AccountRole[];
    readonly status: AccountStatus;
    readonly createdAt: Date;
    readonly updatedAt: Date;
}

export interface AccountPageView {
    readonly content: readonly AccountView[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
