import { http, HttpResponse, RequestHandler } from 'msw';

/**
 * Handlers MSW da customer API (feature 015). `base` é a URL base dos testes
 * (ex.: 'http://localhost:8080'); os caminhos espelham o contrato 001.
 */

interface CustomerBody {
    readonly id?: string;
    readonly name?: string;
    readonly email?: string;
    readonly phone?: string;
    readonly status?: string;
    readonly addresses?: readonly object[];
}

export function createCustomerOk(base: string, customer: CustomerBody): RequestHandler {
    return http.post(`${base}/customers`, () =>
        HttpResponse.json(customerResponse(customer), { status: 201 }),
    );
}

export function createCustomerDuplicate(base: string): RequestHandler {
    return http.post(`${base}/customers`, () =>
        HttpResponse.json(
            { errors: [{ code: 'customer.email.duplicated', message: 'E-mail já em uso.', field: 'email' }] },
            { status: 409 },
        ),
    );
}

export function getCustomerOk(base: string, id: string, customer: CustomerBody): RequestHandler {
    return http.get(`${base}/customers/${id}`, () =>
        HttpResponse.json(customerResponse({ id, ...customer }), { status: 200 }),
    );
}

export function getCustomerNotFound(base: string, id: string): RequestHandler {
    return http.get(`${base}/customers/${id}`, () =>
        HttpResponse.json(
            { errors: [{ code: 'customer.not_found', message: 'Cliente não encontrado.' }] },
            { status: 404 },
        ),
    );
}

export function customersPage(base: string, customers: readonly CustomerBody[], meta?: {
    page?: number;
    size?: number;
    totalPages?: number;
    totalElements?: number;
}): RequestHandler {
    return http.get(`${base}/customers`, () =>
        HttpResponse.json(
            {
                content: customers.map(customerResponse),
                page: meta?.page ?? 0,
                size: meta?.size ?? 20,
                totalElements: meta?.totalElements ?? customers.length,
                totalPages: meta?.totalPages ?? 1,
            },
            { status: 200 },
        ),
    );
}

export function updateCustomerOk(base: string, id: string, customer: CustomerBody): RequestHandler {
    return http.put(`${base}/customers/${id}`, () =>
        HttpResponse.json(customerResponse({ id, ...customer }), { status: 200 }),
    );
}

export function updateCustomerDuplicate(base: string, id: string): RequestHandler {
    return http.put(`${base}/customers/${id}`, () =>
        HttpResponse.json(
            { errors: [{ code: 'customer.email.duplicated', message: 'E-mail já em uso.', field: 'email' }] },
            { status: 409 },
        ),
    );
}

export function deactivateCustomerOk(base: string, id: string): RequestHandler {
    return http.delete(`${base}/customers/${id}`, () => new HttpResponse(null, { status: 204 }));
}

export function deactivateCustomerAlreadyInactive(base: string, id: string): RequestHandler {
    return http.delete(`${base}/customers/${id}`, () =>
        HttpResponse.json(
            { errors: [{ code: 'customer.already_inactive', message: 'Cliente já está inativo.' }] },
            { status: 409 },
        ),
    );
}

function customerResponse(customer: CustomerBody): object {
    const now = new Date('2026-12-08T12:00:00Z').toISOString();
    return {
        id: customer.id ?? 'cus-1',
        name: customer.name ?? 'Maria Silva',
        email: customer.email ?? 'maria@exemplo.com',
        phone: customer.phone ?? '11999998888',
        status: customer.status ?? 'ACTIVE',
        addresses: customer.addresses ?? [
            {
                id: 'addr-1',
                street: 'Rua A',
                number: '100',
                complement: null,
                district: 'Centro',
                city: 'São Paulo',
                state: 'SP',
                zipCode: '01001000',
                default: true,
            },
        ],
        createdAt: now,
        updatedAt: now,
    };
}
