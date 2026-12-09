import { MovementType } from '../../domain/movement-type';
import { StockItemStatus } from '../../domain/stock-item-status';
import { UnitOfMeasure } from '../../domain/unit-of-measure';

export interface StockItemView {
    readonly id: string;
    readonly name: string;
    readonly unit: UnitOfMeasure;
    readonly currentQuantity: number;
    readonly minimumQuantity: number;
    readonly belowMinimum: boolean;
    readonly status: StockItemStatus;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface StockItemPageView {
    readonly content: readonly StockItemView[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

export interface MovementView {
    readonly id: string;
    readonly stockItemId: string;
    readonly type: MovementType;
    readonly quantity: number;
    readonly reason: string | null;
    readonly orderId: string | null;
    readonly productId: string | null;
    readonly occurredAt: string;
}

export interface MovementPageView {
    readonly content: readonly MovementView[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

export interface LowStockView {
    readonly id: string;
    readonly name: string;
    readonly unit: UnitOfMeasure;
    readonly currentQuantity: number;
    readonly minimumQuantity: number;
    readonly missingToMinimum: number;
    readonly rupture: boolean;
}

export interface RecipeItemView {
    readonly stockItemId: string;
    readonly quantityPerUnit: number;
}

export interface RecipeView {
    readonly id: string;
    readonly productId: string;
    readonly items: readonly RecipeItemView[];
}

/** Opção de produto para a ficha técnica (ACL de leitura do catálogo). */
export interface ProductOptionView {
    readonly id: string;
    readonly name: string;
}
