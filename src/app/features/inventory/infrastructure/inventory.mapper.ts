import {
    LowStockView,
    MovementPageView,
    MovementView,
    RecipeView,
    StockItemPageView,
    StockItemView,
} from '../application/common/views';
import { MovementTypeCodec } from './movement-type-codec';
import { StockItemStatusCodec } from './stock-item-status-codec';
import { UnitOfMeasureCodec } from './unit-of-measure-codec';
import {
    LowStockItemResponseDto,
    RecipeResponseDto,
    StockItemPageDto,
    StockItemResponseDto,
    StockMovementPageDto,
    StockMovementResponseDto,
} from './inventory.dto';

export const InventoryMapper = {
    toStockItemView(dto: StockItemResponseDto): StockItemView {
        return {
            id: dto.id,
            name: dto.name,
            unit: UnitOfMeasureCodec.toUnit(dto.unitOfMeasure),
            currentQuantity: dto.currentQuantity,
            minimumQuantity: dto.minimumQuantity,
            belowMinimum: dto.belowMinimum,
            status: StockItemStatusCodec.toStatus(dto.status),
            createdAt: dto.createdAt,
            updatedAt: dto.updatedAt,
        };
    },

    toStockItemPageView(dto: StockItemPageDto): StockItemPageView {
        return {
            content: dto.content.map((item) => InventoryMapper.toStockItemView(item)),
            page: dto.page,
            size: dto.size,
            totalElements: dto.totalElements,
            totalPages: dto.totalPages,
        };
    },

    toLowStockView(dto: LowStockItemResponseDto): LowStockView {
        return {
            id: dto.id,
            name: dto.name,
            unit: UnitOfMeasureCodec.toUnit(dto.unitOfMeasure),
            currentQuantity: dto.currentQuantity,
            minimumQuantity: dto.minimumQuantity,
            missingToMinimum: dto.missingToMinimum,
            rupture: dto.rupture,
        };
    },

    toMovementView(dto: StockMovementResponseDto): MovementView {
        return {
            id: dto.id,
            stockItemId: dto.stockItemId,
            type: MovementTypeCodec.toType(dto.type),
            quantity: dto.quantity,
            reason: dto.reason ?? null,
            orderId: dto.orderId ?? null,
            productId: dto.productId ?? null,
            occurredAt: dto.occurredAt,
        };
    },

    toMovementPageView(dto: StockMovementPageDto): MovementPageView {
        return {
            content: dto.content.map((item) => InventoryMapper.toMovementView(item)),
            page: dto.page,
            size: dto.size,
            totalElements: dto.totalElements,
            totalPages: dto.totalPages,
        };
    },

    toRecipeView(dto: RecipeResponseDto): RecipeView {
        return {
            id: dto.id,
            productId: dto.productId,
            items: dto.items.map((item) => ({
                stockItemId: item.stockItemId,
                quantityPerUnit: item.quantityPerUnit,
            })),
        };
    },
};
