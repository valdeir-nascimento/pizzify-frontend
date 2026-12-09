/**
 * Builders de fixtures do estoque (feature 025). Produzem corpos crus da API
 * (para handlers MSW / interceptação E2E), espelhando o contrato 011 (inventory).
 */

export type ApiUnit = 'GRAM' | 'KILOGRAM' | 'MILLILITER' | 'LITER' | 'UNIT';
export type ApiStockStatus = 'ACTIVE' | 'INACTIVE';
export type ApiMovementType = 'ENTRY' | 'ISSUE' | 'ADJUSTMENT' | 'LOSS';

export function aStockItemBody(overrides?: {
    id?: string;
    name?: string;
    unitOfMeasure?: ApiUnit;
    currentQuantity?: number;
    minimumQuantity?: number;
    belowMinimum?: boolean;
    status?: ApiStockStatus;
    createdAt?: string;
    updatedAt?: string;
}) {
    const currentQuantity = overrides?.currentQuantity ?? 10;
    const minimumQuantity = overrides?.minimumQuantity ?? 5;
    const stamp = new Date('2026-12-09T12:00:00Z').toISOString();
    return {
        id: overrides?.id ?? 'stk-1',
        name: overrides?.name ?? 'Muçarela',
        unitOfMeasure: overrides?.unitOfMeasure ?? 'KILOGRAM',
        currentQuantity,
        minimumQuantity,
        belowMinimum: overrides?.belowMinimum ?? currentQuantity < minimumQuantity,
        status: overrides?.status ?? 'ACTIVE',
        createdAt: overrides?.createdAt ?? stamp,
        updatedAt: overrides?.updatedAt ?? stamp,
    };
}

export function aStockItemPage(
    content: readonly ReturnType<typeof aStockItemBody>[],
    meta?: { page?: number; size?: number; totalPages?: number },
) {
    return {
        content,
        page: meta?.page ?? 0,
        size: meta?.size ?? 100,
        totalElements: content.length,
        totalPages: meta?.totalPages ?? 1,
    };
}

export function aLowStockBody(overrides?: {
    id?: string;
    name?: string;
    unitOfMeasure?: ApiUnit;
    currentQuantity?: number;
    minimumQuantity?: number;
    missingToMinimum?: number;
    rupture?: boolean;
    status?: ApiStockStatus;
}) {
    const currentQuantity = overrides?.currentQuantity ?? 2;
    const minimumQuantity = overrides?.minimumQuantity ?? 5;
    return {
        id: overrides?.id ?? 'stk-low',
        name: overrides?.name ?? 'Molho de tomate',
        unitOfMeasure: overrides?.unitOfMeasure ?? 'LITER',
        currentQuantity,
        minimumQuantity,
        missingToMinimum: overrides?.missingToMinimum ?? Math.max(0, minimumQuantity - currentQuantity),
        rupture: overrides?.rupture ?? currentQuantity <= 0,
        status: overrides?.status ?? 'ACTIVE',
    };
}

export function aMovementBody(overrides?: {
    id?: string;
    stockItemId?: string;
    type?: ApiMovementType;
    quantity?: number;
    reason?: string | null;
    orderId?: string | null;
    productId?: string | null;
    occurredAt?: string;
}) {
    return {
        id: overrides?.id ?? 'mov-1',
        stockItemId: overrides?.stockItemId ?? 'stk-1',
        type: overrides?.type ?? 'ENTRY',
        quantity: overrides?.quantity ?? 5,
        reason: overrides?.reason ?? null,
        orderId: overrides?.orderId ?? null,
        productId: overrides?.productId ?? null,
        occurredAt: overrides?.occurredAt ?? new Date('2026-12-09T12:30:00Z').toISOString(),
    };
}

export function aMovementPage(
    content: readonly ReturnType<typeof aMovementBody>[],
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

export function aRecipeBody(overrides?: {
    id?: string;
    productId?: string;
    items?: readonly { stockItemId: string; quantityPerUnit: number }[];
}) {
    return {
        id: overrides?.id ?? 'rec-1',
        productId: overrides?.productId ?? 'prod-1',
        items: overrides?.items ?? [{ stockItemId: 'stk-1', quantityPerUnit: 0.2 }],
    };
}

export function aProductLookupPage(
    content: readonly { id: string; name: string }[] = [{ id: 'prod-1', name: 'Margherita' }],
) {
    return { content, page: 0, size: 100, totalElements: content.length, totalPages: 1 };
}

export function anOrderConsumptionBody(overrides?: {
    id?: string;
    orderId?: string;
    consumedAt?: string;
    lines?: readonly {
        productId: string;
        stockItemId?: string | null;
        quantity?: number | null;
        ignored: boolean;
    }[];
}) {
    return {
        id: overrides?.id ?? 'cons-1',
        orderId: overrides?.orderId ?? 'ord-1',
        consumedAt: overrides?.consumedAt ?? new Date('2026-12-09T13:00:00Z').toISOString(),
        lines: overrides?.lines ?? [
            { productId: 'prod-1', stockItemId: 'stk-1', quantity: 0.4, ignored: false },
        ],
    };
}
