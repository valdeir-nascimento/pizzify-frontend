/**
 * Builders de fixtures de pedidos (feature 019). Produzem corpos crus da API
 * (para handlers MSW / interceptação E2E), espelhando o contrato 005 e as leituras
 * de apoio (clientes 001, endereços 002, produtos 004).
 */

export function anOrderItemBody(overrides?: {
    productId?: string;
    productName?: string;
    unitPrice?: number;
    quantity?: number;
    subtotal?: number;
}) {
    const unitPrice = overrides?.unitPrice ?? 39.9;
    const quantity = overrides?.quantity ?? 2;
    return {
        productId: overrides?.productId ?? 'prod-1',
        productName: overrides?.productName ?? 'Margherita',
        unitPrice,
        quantity,
        subtotal: overrides?.subtotal ?? Number((unitPrice * quantity).toFixed(2)),
    };
}

export function aDeliveryAddressBody(overrides?: {
    street?: string;
    number?: string;
    complement?: string | null;
    district?: string;
    city?: string;
    state?: string;
    zipCode?: string;
}) {
    return {
        street: overrides?.street ?? 'Rua das Pizzas',
        number: overrides?.number ?? '100',
        complement: overrides?.complement ?? 'Apto 12',
        district: overrides?.district ?? 'Centro',
        city: overrides?.city ?? 'São Paulo',
        state: overrides?.state ?? 'SP',
        zipCode: overrides?.zipCode ?? '01001-000',
    };
}

export function anOrderResponseBody(overrides?: {
    id?: string;
    customerId?: string;
    customerName?: string;
    customerPhone?: string;
    deliveryType?: 'DELIVERY' | 'PICKUP';
    deliveryAddress?: ReturnType<typeof aDeliveryAddressBody> | null;
    items?: readonly ReturnType<typeof anOrderItemBody>[];
    total?: number;
    status?: 'RECEIVED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'READY_FOR_PICKUP' | 'DELIVERED' | 'CANCELLED';
}) {
    const now = new Date('2026-12-08T12:00:00Z').toISOString();
    const deliveryType = overrides?.deliveryType ?? 'DELIVERY';
    const items = overrides?.items ?? [anOrderItemBody()];
    const total = overrides?.total ?? Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
    const deliveryAddress =
        overrides?.deliveryAddress !== undefined
            ? overrides.deliveryAddress
            : deliveryType === 'DELIVERY'
              ? aDeliveryAddressBody()
              : null;
    return {
        id: overrides?.id ?? 'ord-1',
        customerId: overrides?.customerId ?? 'cus-1',
        customerName: overrides?.customerName ?? 'Maria Souza',
        customerPhone: overrides?.customerPhone ?? '+55 11 99999-0000',
        deliveryType,
        deliveryAddress,
        items,
        total,
        status: overrides?.status ?? 'RECEIVED',
        createdAt: now,
        updatedAt: now,
    };
}

export function aCustomerLookupBody(overrides?: { id?: string; name?: string; phone?: string | null }) {
    return {
        id: overrides?.id ?? 'cus-1',
        name: overrides?.name ?? 'Maria Souza',
        phone: overrides?.phone ?? '+55 11 99999-0000',
        status: 'ACTIVE',
    };
}

export function anAddressLookupBody(overrides?: { id?: string; street?: string; number?: string }) {
    return {
        id: overrides?.id ?? 'addr-1',
        street: overrides?.street ?? 'Rua das Pizzas',
        number: overrides?.number ?? '100',
        complement: null,
        district: 'Centro',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01001-000',
    };
}

export function aProductLookupBody(overrides?: { id?: string; name?: string; price?: number }) {
    return {
        id: overrides?.id ?? 'prod-1',
        name: overrides?.name ?? 'Margherita',
        price: overrides?.price ?? 39.9,
        availability: 'AVAILABLE',
    };
}

export function anOrderPage(
    content: readonly ReturnType<typeof anOrderResponseBody>[],
    meta?: { page?: number; size?: number; totalPages?: number },
) {
    return {
        content,
        page: meta?.page ?? 0,
        size: meta?.size ?? 20,
        totalElements: content.length,
        totalPages: meta?.totalPages ?? 1,
    };
}

export function aLookupPage<T>(content: readonly T[]) {
    return { content, page: 0, size: 100, totalElements: content.length, totalPages: 1 };
}
