import { CustomerStatus } from '@features/customer/domain/customer-status';
import { AddressView, CustomerView } from '@features/customer/application/common/views';

/**
 * Builders de fixtures da feature de clientes (convenção `aX().withX().build()`).
 * Produz tanto views de domínio quanto corpos crus da API (para handlers MSW).
 */

export function anAddressView() {
    let id = 'addr-1';
    let isDefault = true;

    const builder = {
        withId(value: string) {
            id = value;
            return builder;
        },
        notDefault() {
            isDefault = false;
            return builder;
        },
        build(): AddressView {
            return {
                id,
                street: 'Rua A',
                number: '100',
                complement: null,
                district: 'Centro',
                city: 'São Paulo',
                state: 'SP',
                zipCode: '01001000',
                isDefault,
            };
        },
    };
    return builder;
}

export function aCustomerView() {
    let id = 'cus-1';
    let name = 'Maria Silva';
    let email = 'maria@exemplo.com';
    let phone = '11999998888';
    let status = CustomerStatus.ATIVO;
    let addresses: AddressView[] = [anAddressView().build()];

    const builder = {
        withId(value: string) {
            id = value;
            return builder;
        },
        withName(value: string) {
            name = value;
            return builder;
        },
        withEmail(value: string) {
            email = value;
            return builder;
        },
        withPhone(value: string) {
            phone = value;
            return builder;
        },
        inactive() {
            status = CustomerStatus.INATIVO;
            return builder;
        },
        withAddresses(...value: AddressView[]) {
            addresses = value;
            return builder;
        },
        build(): CustomerView {
            return {
                id,
                name,
                email,
                phone,
                status,
                addresses,
                createdAt: new Date('2026-12-08T12:00:00Z'),
                updatedAt: new Date('2026-12-08T12:00:00Z'),
            };
        },
    };
    return builder;
}

/** Corpo cru de `AddressResponse` (API 002, `default: boolean`) para MSW. */
export function anAddressResponseBody(overrides?: {
    id?: string;
    street?: string;
    number?: string;
    complement?: string | null;
    district?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    default?: boolean;
}) {
    return {
        id: overrides?.id ?? 'addr-1',
        street: overrides?.street ?? 'Rua A',
        number: overrides?.number ?? '100',
        complement: overrides?.complement ?? null,
        district: overrides?.district ?? 'Centro',
        city: overrides?.city ?? 'São Paulo',
        state: overrides?.state ?? 'SP',
        zipCode: overrides?.zipCode ?? '01001000',
        default: overrides?.default ?? false,
    };
}

/** Corpo cru de `CepLookupResponse` (API 003, feature 017) para MSW. */
export function aCepLookupResponseBody(overrides?: {
    cep?: string;
    street?: string;
    district?: string;
    city?: string;
    state?: string;
}) {
    return {
        cep: overrides?.cep ?? '01001000',
        street: overrides?.street ?? 'Praça da Sé',
        district: overrides?.district ?? 'Sé',
        city: overrides?.city ?? 'São Paulo',
        state: overrides?.state ?? 'SP',
    };
}

/** Corpo cru de `CustomerResponse` (API 001, status em inglês) para MSW. */
export function aCustomerResponseBody(overrides?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    status?: string;
}) {
    return {
        id: overrides?.id ?? 'cus-1',
        name: overrides?.name ?? 'Maria Silva',
        email: overrides?.email ?? 'maria@exemplo.com',
        phone: overrides?.phone ?? '11999998888',
        status: overrides?.status ?? 'ACTIVE',
    };
}
