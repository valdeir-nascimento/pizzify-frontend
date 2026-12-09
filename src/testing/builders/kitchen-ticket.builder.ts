/**
 * Builders de fixtures de comandas (feature 020). Produzem corpos crus da API
 * (para handlers MSW / interceptação E2E), espelhando o contrato 006 (kitchen-production).
 */

export type ApiProductionStatus = 'QUEUED' | 'IN_PROGRESS' | 'READY' | 'CANCELLED';

export function aTicketItemBody(overrides?: {
    productId?: string;
    productName?: string;
    quantity?: number;
}) {
    return {
        productId: overrides?.productId ?? 'prod-1',
        productName: overrides?.productName ?? 'Margherita',
        quantity: overrides?.quantity ?? 2,
    };
}

export function aKitchenTicketBody(overrides?: {
    id?: string;
    orderId?: string;
    status?: ApiProductionStatus;
    items?: readonly ReturnType<typeof aTicketItemBody>[];
    openedAt?: string;
    startedAt?: string | null;
    readyAt?: string | null;
    cancelledAt?: string | null;
}) {
    const openedAt = overrides?.openedAt ?? new Date('2026-12-09T12:00:00Z').toISOString();
    return {
        id: overrides?.id ?? 'tkt-1',
        orderId: overrides?.orderId ?? 'ord-1',
        status: overrides?.status ?? 'QUEUED',
        items: overrides?.items ?? [aTicketItemBody()],
        openedAt,
        startedAt: overrides?.startedAt ?? null,
        readyAt: overrides?.readyAt ?? null,
        cancelledAt: overrides?.cancelledAt ?? null,
    };
}

export function aKitchenPage(
    content: readonly ReturnType<typeof aKitchenTicketBody>[],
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
