import { DomainError } from './domain-error';

function requireNonEmpty(raw: string | null | undefined, code: string, field: string): string {
    const value = (raw ?? '').trim();
    if (value === '') {
        throw new DomainError(code, 'Identificador obrigatório.', field);
    }
    return value;
}

export class CustomerRef {
    private constructor(readonly value: string) {}
    static of(raw: string | null | undefined): CustomerRef {
        return new CustomerRef(requireNonEmpty(raw, 'order.customer.required', 'customerId'));
    }
}

export class ProductRef {
    private constructor(readonly value: string) {}
    static of(raw: string | null | undefined): ProductRef {
        return new ProductRef(requireNonEmpty(raw, 'order.item.product.required', 'productId'));
    }
}

export class AddressRef {
    private constructor(readonly value: string) {}
    static of(raw: string | null | undefined): AddressRef {
        return new AddressRef(requireNonEmpty(raw, 'order.address.required', 'addressId'));
    }
}
