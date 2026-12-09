/** DTOs crus do backend 011 (inventory). Status/tipos/unidades em EN; a borda traduz. */

export interface StockItemResponseDto {
    readonly id: string;
    readonly name: string;
    readonly unitOfMeasure: string;
    readonly currentQuantity: number;
    readonly minimumQuantity: number;
    readonly belowMinimum: boolean;
    readonly status: string;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface StockItemPageDto {
    readonly content: readonly StockItemResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

export interface LowStockItemResponseDto {
    readonly id: string;
    readonly name: string;
    readonly unitOfMeasure: string;
    readonly currentQuantity: number;
    readonly minimumQuantity: number;
    readonly missingToMinimum: number;
    readonly rupture: boolean;
    readonly status: string;
}

export interface StockMovementResponseDto {
    readonly id: string;
    readonly stockItemId: string;
    readonly type: string;
    readonly quantity: number;
    readonly reason?: string | null;
    readonly orderId?: string | null;
    readonly productId?: string | null;
    readonly occurredAt: string;
}

export interface StockMovementPageDto {
    readonly content: readonly StockMovementResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

export interface RecipeItemDto {
    readonly stockItemId: string;
    readonly quantityPerUnit: number;
}

export interface RecipeResponseDto {
    readonly id: string;
    readonly productId: string;
    readonly items: readonly RecipeItemDto[];
}

/** Página de produtos do catálogo (004) usada na ACL de leitura da ficha. */
export interface ProductLookupDto {
    readonly id: string;
    readonly name: string;
}

export interface ProductLookupPageDto {
    readonly content: readonly ProductLookupDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
