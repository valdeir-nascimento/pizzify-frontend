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

/* ----------------------------- Endereços (feature 016) ----------------------------- */

interface AddressBody {
    readonly id?: string;
    readonly street?: string;
    readonly number?: string;
    readonly complement?: string | null;
    readonly district?: string;
    readonly city?: string;
    readonly state?: string;
    readonly zipCode?: string;
    readonly default?: boolean;
}

export function addressResponse(address: AddressBody): object {
    return {
        id: address.id ?? 'addr-1',
        street: address.street ?? 'Rua A',
        number: address.number ?? '100',
        complement: address.complement ?? null,
        district: address.district ?? 'Centro',
        city: address.city ?? 'São Paulo',
        state: address.state ?? 'SP',
        zipCode: address.zipCode ?? '01001000',
        default: address.default ?? false,
    };
}

export function listAddressesOk(
    base: string,
    customerId: string,
    addresses: readonly AddressBody[],
): RequestHandler {
    return http.get(`${base}/customers/${customerId}/addresses`, () =>
        HttpResponse.json(addresses.map(addressResponse), { status: 200 }),
    );
}

export function addAddressOk(base: string, customerId: string, address: AddressBody): RequestHandler {
    return http.post(`${base}/customers/${customerId}/addresses`, () =>
        HttpResponse.json(addressResponse(address), { status: 201 }),
    );
}

export function addAddressInvalid(base: string, customerId: string): RequestHandler {
    return http.post(`${base}/customers/${customerId}/addresses`, () =>
        HttpResponse.json(
            {
                errors: [
                    { code: 'address.state.invalid', message: 'UF inválida.', field: 'state' },
                    { code: 'address.zipcode.required', message: 'CEP é obrigatório.', field: 'zipCode' },
                ],
            },
            { status: 422 },
        ),
    );
}

export function addAddressInactive(base: string, customerId: string): RequestHandler {
    return http.post(`${base}/customers/${customerId}/addresses`, () =>
        HttpResponse.json(
            { errors: [{ code: 'customer.inactive', message: 'Cliente inativo.' }] },
            { status: 409 },
        ),
    );
}

export function updateAddressOk(
    base: string,
    customerId: string,
    addressId: string,
    address: AddressBody,
): RequestHandler {
    return http.put(`${base}/customers/${customerId}/addresses/${addressId}`, () =>
        HttpResponse.json(addressResponse({ id: addressId, ...address }), { status: 200 }),
    );
}

export function removeAddressOk(base: string, customerId: string, addressId: string): RequestHandler {
    return http.delete(
        `${base}/customers/${customerId}/addresses/${addressId}`,
        () => new HttpResponse(null, { status: 204 }),
    );
}

export function removeAddressLastRemaining(
    base: string,
    customerId: string,
    addressId: string,
): RequestHandler {
    return http.delete(`${base}/customers/${customerId}/addresses/${addressId}`, () =>
        HttpResponse.json(
            { errors: [{ code: 'address.last_remaining', message: 'Não é possível remover o último endereço.' }] },
            { status: 409 },
        ),
    );
}

export function setDefaultAddressOk(
    base: string,
    customerId: string,
    addressId: string,
    address: AddressBody,
): RequestHandler {
    return http.put(`${base}/customers/${customerId}/addresses/${addressId}/default`, () =>
        HttpResponse.json(addressResponse({ id: addressId, ...address, default: true }), { status: 200 }),
    );
}

/* ----------------------------- CEP lookup (feature 017) ----------------------------- */

interface CepLookupBody {
    readonly cep?: string;
    readonly street?: string;
    readonly district?: string;
    readonly city?: string;
    readonly state?: string;
}

export function lookupCepOk(base: string, cep: CepLookupBody): RequestHandler {
    return http.get(`${base}/cep/:cep`, () =>
        HttpResponse.json(
            {
                cep: cep.cep ?? '01001000',
                street: cep.street ?? 'Praça da Sé',
                district: cep.district ?? 'Sé',
                city: cep.city ?? 'São Paulo',
                state: cep.state ?? 'SP',
            },
            { status: 200 },
        ),
    );
}

/** CEP geral de cidade: logradouro e bairro vazios (dado válido, não erro). */
export function lookupCepCityOnly(base: string): RequestHandler {
    return http.get(`${base}/cep/:cep`, () =>
        HttpResponse.json(
            { cep: '01000000', street: '', district: '', city: 'São Paulo', state: 'SP' },
            { status: 200 },
        ),
    );
}

export function lookupCepNotFound(base: string): RequestHandler {
    return http.get(`${base}/cep/:cep`, () =>
        HttpResponse.json(
            { errors: [{ code: 'cep.not_found', message: 'CEP não encontrado.' }] },
            { status: 404 },
        ),
    );
}

export function lookupCepUnavailable(base: string): RequestHandler {
    return http.get(`${base}/cep/:cep`, () =>
        HttpResponse.json(
            { errors: [{ code: 'cep.lookup_unavailable', message: 'Consulta de CEP indisponível.' }] },
            { status: 503 },
        ),
    );
}

export function lookupCepInvalid(base: string): RequestHandler {
    return http.get(`${base}/cep/:cep`, () =>
        HttpResponse.json(
            {
                errors: [
                    { code: 'customer.validation_failed', message: 'CEP inválido.', field: 'zipCode' },
                ],
            },
            { status: 422 },
        ),
    );
}
