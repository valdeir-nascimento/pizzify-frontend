/**
 * Builders de fixtures do catálogo (feature 018). Produzem corpos crus da API
 * (para handlers MSW / interceptação E2E), espelhando o contrato 004.
 */

export function aCategoryResponseBody(overrides?: {
    id?: string;
    name?: string;
    status?: 'ACTIVE' | 'INACTIVE';
}) {
    const now = new Date('2026-12-08T12:00:00Z').toISOString();
    return {
        id: overrides?.id ?? 'cat-1',
        name: overrides?.name ?? 'Pizzas',
        status: overrides?.status ?? 'ACTIVE',
        createdAt: now,
        updatedAt: now,
    };
}

export function aProductResponseBody(overrides?: {
    id?: string;
    name?: string;
    description?: string | null;
    categoryId?: string;
    price?: number;
    availability?: 'AVAILABLE' | 'UNAVAILABLE';
}) {
    const now = new Date('2026-12-08T12:00:00Z').toISOString();
    return {
        id: overrides?.id ?? 'prod-1',
        name: overrides?.name ?? 'Margherita',
        description: overrides?.description ?? 'Molho de tomate, muçarela e manjericão.',
        categoryId: overrides?.categoryId ?? 'cat-1',
        price: overrides?.price ?? 39.9,
        availability: overrides?.availability ?? 'AVAILABLE',
        createdAt: now,
        updatedAt: now,
    };
}

export function aPage<T>(content: readonly T[], meta?: { page?: number; size?: number; totalPages?: number }) {
    return {
        content,
        page: meta?.page ?? 0,
        size: meta?.size ?? 20,
        totalElements: content.length,
        totalPages: meta?.totalPages ?? 1,
    };
}
