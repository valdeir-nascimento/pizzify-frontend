import { AccountRole } from '@features/auth/domain/account-role';
import { AccountStatus } from '@features/auth/domain/account-status';
import { AccountView, SessionView } from '@features/auth/application/common/views';

/**
 * Builders de fixtures da feature de auth (convenção do projeto: `aX().withX().build()`).
 * Produz tanto views de domínio quanto corpos crus da API (para handlers MSW).
 */

export function aSessionView() {
    let accessToken = 'jwt-token';
    const expiresAt = new Date('2026-12-08T13:00:00Z');
    let roles: AccountRole[] = [AccountRole.CLIENTE];
    let subject = 'cliente@exemplo.com';

    const builder = {
        withRoles(...value: AccountRole[]) {
            roles = value;
            return builder;
        },
        withSubject(value: string) {
            subject = value;
            return builder;
        },
        withToken(value: string) {
            accessToken = value;
            return builder;
        },
        build(): SessionView {
            return { accessToken, expiresAt, roles, subject };
        },
    };
    return builder;
}

export function anAccountView() {
    let id = 'acc-1';
    let loginIdentifier = 'gerente@pizzify.com';
    let roles: AccountRole[] = [AccountRole.GERENTE];
    let status = AccountStatus.ATIVA;

    const builder = {
        withId(value: string) {
            id = value;
            return builder;
        },
        withLoginIdentifier(value: string) {
            loginIdentifier = value;
            return builder;
        },
        withRoles(...value: AccountRole[]) {
            roles = value;
            return builder;
        },
        inactive() {
            status = AccountStatus.INATIVA;
            return builder;
        },
        build(): AccountView {
            return {
                id,
                loginIdentifier,
                roles,
                status,
                createdAt: new Date('2026-12-08T12:00:00Z'),
                updatedAt: new Date('2026-12-08T12:00:00Z'),
            };
        },
    };
    return builder;
}

/** Corpo cru de `AuthenticationResponse` (API 013, papéis em inglês) para MSW. */
export function anAuthResponseBody(overrides?: {
    roles?: readonly string[];
    expiresAt?: string;
    accessToken?: string;
}) {
    return {
        accessToken: overrides?.accessToken ?? 'jwt-token',
        tokenType: 'Bearer',
        expiresAt: overrides?.expiresAt ?? '2026-12-08T13:00:00Z',
        roles: overrides?.roles ?? ['CUSTOMER'],
    };
}

/** Corpo cru de `AccountResponse` (API 013) para MSW. */
export function anAccountResponseBody(overrides?: {
    id?: string;
    loginIdentifier?: string;
    roles?: readonly string[];
    status?: string;
}) {
    return {
        id: overrides?.id ?? 'acc-1',
        loginIdentifier: overrides?.loginIdentifier ?? 'gerente@pizzify.com',
        roles: overrides?.roles ?? ['MANAGER'],
        status: overrides?.status ?? 'ACTIVE',
        createdAt: '2026-12-08T12:00:00Z',
        updatedAt: '2026-12-08T12:00:00Z',
    };
}
