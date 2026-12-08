import { http, HttpResponse, RequestHandler } from 'msw';

/**
 * Handlers MSW específicos da identity API (feature 027). `base` é a URL base configurada
 * nos testes (ex.: 'http://localhost:8080'); os caminhos espelham o contrato 013 (`/api/v1`).
 */

interface AccountBody {
    readonly id?: string;
    readonly loginIdentifier?: string;
    readonly roles?: readonly string[];
    readonly status?: string;
    readonly createdAt?: string;
    readonly updatedAt?: string;
}

export function loginOk(
    base: string,
    body: { accessToken: string; tokenType?: string; expiresAt: string; roles: readonly string[] },
): RequestHandler {
    return http.post(`${base}/auth/login`, () =>
        HttpResponse.json({ tokenType: 'Bearer', ...body }, { status: 200 }),
    );
}

export function loginInvalid(base: string): RequestHandler {
    return http.post(`${base}/auth/login`, () =>
        HttpResponse.json(
            { errors: [{ code: 'auth.credentials.invalid', message: 'Credencial inválida.' }] },
            { status: 401 },
        ),
    );
}

export function registerOk(base: string, account: AccountBody): RequestHandler {
    return http.post(`${base}/auth/register`, () =>
        HttpResponse.json(accountResponse(account), { status: 201 }),
    );
}

export function registerDuplicate(base: string): RequestHandler {
    return http.post(`${base}/auth/register`, () =>
        HttpResponse.json(
            { errors: [{ code: 'auth.email.duplicate', message: 'E-mail já em uso.', field: 'email' }] },
            { status: 409 },
        ),
    );
}

export function provisionOk(base: string, account: AccountBody): RequestHandler {
    return http.post(`${base}/accounts`, () =>
        HttpResponse.json(accountResponse(account), { status: 201 }),
    );
}

export function provisionDuplicate(base: string): RequestHandler {
    return http.post(`${base}/accounts`, () =>
        HttpResponse.json(
            { errors: [{ code: 'auth.email.duplicate', message: 'E-mail já em uso.', field: 'email' }] },
            { status: 409 },
        ),
    );
}

export function accountsPage(base: string, accounts: readonly AccountBody[]): RequestHandler {
    return http.get(`${base}/accounts`, () =>
        HttpResponse.json(
            {
                content: accounts.map(accountResponse),
                page: 0,
                size: 20,
                totalElements: accounts.length,
                totalPages: 1,
            },
            { status: 200 },
        ),
    );
}

export function accountOk(base: string, id: string, account: AccountBody): RequestHandler {
    return http.get(`${base}/accounts/${id}`, () =>
        HttpResponse.json(accountResponse({ id, ...account }), { status: 200 }),
    );
}

export function deactivateOk(base: string, id: string, account: AccountBody): RequestHandler {
    return http.post(`${base}/accounts/${id}/deactivate`, () =>
        HttpResponse.json(accountResponse({ id, status: 'INACTIVE', ...account }), { status: 200 }),
    );
}

export function reactivateOk(base: string, id: string, account: AccountBody): RequestHandler {
    return http.post(`${base}/accounts/${id}/reactivate`, () =>
        HttpResponse.json(accountResponse({ id, status: 'ACTIVE', ...account }), { status: 200 }),
    );
}

function accountResponse(account: AccountBody): object {
    const now = new Date('2026-12-08T12:00:00Z').toISOString();
    return {
        id: account.id ?? 'acc-1',
        loginIdentifier: account.loginIdentifier ?? 'cliente@exemplo.com',
        roles: account.roles ?? ['CUSTOMER'],
        status: account.status ?? 'ACTIVE',
        createdAt: account.createdAt ?? now,
        updatedAt: account.updatedAt ?? now,
    };
}
