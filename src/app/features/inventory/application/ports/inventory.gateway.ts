import { Result } from '@core/result';
import { MovementType } from '../../domain/movement-type';
import { StockItemStatus } from '../../domain/stock-item-status';
import { UnitOfMeasure } from '../../domain/unit-of-measure';
import {
    LowStockView,
    MovementPageView,
    MovementView,
    RecipeView,
    StockItemPageView,
    StockItemView,
} from '../common/views';
import { ListStockItemsQuery } from '../list-stock-items/list-stock-items.query';
import { ListMovementsQuery } from '../list-movements/list-movements.query';

/** Dados já validados de um insumo (nome/unidade/mínimo). */
export interface StockItemInput {
    readonly name: string;
    readonly unit: UnitOfMeasure;
    readonly minimumQuantity: number;
}

/** Movimentação de delta (entrada/saída/perda), quantidade já validada (> 0). */
export interface MovementInput {
    readonly type: MovementType;
    readonly quantity: number;
    readonly reason: string | null;
}

/** Ajuste de inventário, quantidade apurada já validada (≥ 0). */
export interface AdjustInput {
    readonly countedQuantity: number;
    readonly reason: string | null;
}

/** Linha da ficha técnica, já validada (quantidade por unidade > 0). */
export interface RecipeLineInput {
    readonly stockItemId: string;
    readonly quantityPerUnit: number;
}

/**
 * Porta do estoque (leitura + comando). Recebe dados já validados pelos use cases
 * e devolve views. Implementada por um adapter HTTP na infraestrutura.
 */
export abstract class InventoryGateway {
    abstract listStockItems(query: ListStockItemsQuery): Promise<Result<StockItemPageView>>;
    abstract getStockItem(id: string): Promise<Result<StockItemView>>;
    abstract createStockItem(input: StockItemInput): Promise<Result<StockItemView>>;
    abstract updateStockItem(id: string, input: StockItemInput): Promise<Result<StockItemView>>;
    abstract setStatus(id: string, target: StockItemStatus): Promise<Result<StockItemView>>;
    abstract listLowStock(): Promise<Result<readonly LowStockView[]>>;
    abstract registerMovement(id: string, input: MovementInput): Promise<Result<MovementView>>;
    abstract adjustStock(id: string, input: AdjustInput): Promise<Result<MovementView>>;
    abstract listMovements(query: ListMovementsQuery): Promise<Result<MovementPageView>>;
    abstract defineRecipe(productId: string, items: readonly RecipeLineInput[]): Promise<Result<RecipeView>>;
    abstract getRecipe(productId: string): Promise<Result<RecipeView | null>>;
}
