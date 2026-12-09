import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Notification, Result } from '@core/result';
import { StockItemStatus } from '../domain/stock-item-status';
import {
    LowStockView,
    MovementPageView,
    MovementView,
    RecipeView,
    StockItemPageView,
    StockItemView,
} from '../application/common/views';
import {
    AdjustInput,
    InventoryGateway,
    MovementInput,
    RecipeLineInput,
    StockItemInput,
} from '../application/ports/inventory.gateway';
import { ListStockItemsQuery } from '../application/list-stock-items/list-stock-items.query';
import { ListMovementsQuery } from '../application/list-movements/list-movements.query';
import { MovementTypeCodec } from './movement-type-codec';
import { StockItemStatusCodec } from './stock-item-status-codec';
import { UnitOfMeasureCodec } from './unit-of-measure-codec';
import { InventoryMapper } from './inventory.mapper';
import {
    LowStockItemResponseDto,
    RecipeResponseDto,
    StockItemPageDto,
    StockItemResponseDto,
    StockMovementPageDto,
    StockMovementResponseDto,
} from './inventory.dto';

@Injectable()
export class InventoryHttpGateway extends InventoryGateway {
    private readonly http = inject(HttpGateway);

    override async listStockItems(query: ListStockItemsQuery): Promise<Result<StockItemPageView>> {
        const params: Record<string, string | number> = { page: query.page, size: query.size };
        if (query.status) {
            params['status'] = StockItemStatusCodec.toApiStatus(query.status);
        }
        if (query.name) {
            params['name'] = query.name;
        }
        const result = await this.http.get<StockItemPageDto>('/stock-items', { params });
        return result.map(InventoryMapper.toStockItemPageView);
    }

    override async getStockItem(id: string): Promise<Result<StockItemView>> {
        const result = await this.http.get<StockItemResponseDto>(`/stock-items/${id}`);
        return result.map(InventoryMapper.toStockItemView);
    }

    override async createStockItem(input: StockItemInput): Promise<Result<StockItemView>> {
        const result = await this.http.post<StockItemResponseDto>('/stock-items', this.itemBody(input));
        return result.map(InventoryMapper.toStockItemView);
    }

    override async updateStockItem(id: string, input: StockItemInput): Promise<Result<StockItemView>> {
        const result = await this.http.put<StockItemResponseDto>(`/stock-items/${id}`, this.itemBody(input));
        return result.map(InventoryMapper.toStockItemView);
    }

    override async setStatus(id: string, target: StockItemStatus): Promise<Result<StockItemView>> {
        const action = target === StockItemStatus.ATIVO ? 'activate' : 'deactivate';
        const result = await this.http.post<StockItemResponseDto>(`/stock-items/${id}/${action}`, {});
        return result.map(InventoryMapper.toStockItemView);
    }

    override async listLowStock(): Promise<Result<readonly LowStockView[]>> {
        const result = await this.http.get<readonly LowStockItemResponseDto[]>('/stock-items/low-stock');
        return result.map((items) => items.map(InventoryMapper.toLowStockView));
    }

    override async registerMovement(id: string, input: MovementInput): Promise<Result<MovementView>> {
        const body = {
            type: MovementTypeCodec.toApiType(input.type),
            quantity: input.quantity,
            reason: input.reason,
        };
        const result = await this.http.post<StockMovementResponseDto>(`/stock-items/${id}/movements`, body);
        return result.map(InventoryMapper.toMovementView);
    }

    override async adjustStock(id: string, input: AdjustInput): Promise<Result<MovementView>> {
        const body = { countedQuantity: input.countedQuantity, reason: input.reason };
        const result = await this.http.post<StockMovementResponseDto>(`/stock-items/${id}/adjust`, body);
        return result.map(InventoryMapper.toMovementView);
    }

    override async listMovements(query: ListMovementsQuery): Promise<Result<MovementPageView>> {
        const params: Record<string, string | number> = { page: query.page, size: query.size };
        if (query.type) {
            params['type'] = MovementTypeCodec.toApiType(query.type);
        }
        if (query.from) {
            params['from'] = query.from;
        }
        if (query.to) {
            params['to'] = query.to;
        }
        const result = await this.http.get<StockMovementPageDto>(
            `/stock-items/${query.stockItemId}/movements`,
            { params },
        );
        return result.map(InventoryMapper.toMovementPageView);
    }

    override async defineRecipe(
        productId: string,
        items: readonly RecipeLineInput[],
    ): Promise<Result<RecipeView>> {
        const body = { items: items.map((i) => ({ stockItemId: i.stockItemId, quantityPerUnit: i.quantityPerUnit })) };
        const result = await this.http.put<RecipeResponseDto>(`/recipes/${productId}`, body);
        return result.map(InventoryMapper.toRecipeView);
    }

    override async getRecipe(productId: string): Promise<Result<RecipeView | null>> {
        const result = await this.http.get<RecipeResponseDto>(`/recipes/${productId}`);
        // Ausência de ficha (404) é dado, não erro: devolve null.
        if (result.isFailure()) {
            return this.nullIfNotFound(result.notification());
        }
        return Result.success<RecipeView | null>(InventoryMapper.toRecipeView(result.value()));
    }

    private itemBody(input: StockItemInput) {
        return {
            name: input.name,
            unitOfMeasure: UnitOfMeasureCodec.toApiUnit(input.unit),
            minimumQuantity: input.minimumQuantity,
        };
    }

    private nullIfNotFound(notification: Notification): Result<RecipeView | null> {
        const code = notification.errors[0]?.code ?? '';
        if (code === 'inventory.recipe.not_found' || code === 'resource.notFound') {
            return Result.success<RecipeView | null>(null);
        }
        return Result.failure<RecipeView | null>(notification);
    }
}
