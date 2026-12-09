import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Notification, Result } from '@core/result';
import { ConsumptionView } from '../application/common/views';
import { InventoryConsumptionGateway } from '../application/ports/inventory-consumption.gateway';

interface ConsumptionLineDto {
    readonly productId: string;
    readonly stockItemId?: string | null;
    readonly quantity?: number | null;
    readonly ignored: boolean;
}

interface OrderConsumptionResponseDto {
    readonly id: string;
    readonly orderId: string;
    readonly consumedAt: string;
    readonly lines: readonly ConsumptionLineDto[];
}

function toView(dto: OrderConsumptionResponseDto): ConsumptionView {
    return {
        id: dto.id,
        orderId: dto.orderId,
        consumedAt: dto.consumedAt,
        lines: dto.lines.map((line) => ({
            productId: line.productId,
            stockItemId: line.stockItemId ?? null,
            quantity: line.quantity ?? null,
            ignored: line.ignored,
        })),
    };
}

/** ACL da order para a baixa de estoque (backend 011): escreve e lê o consumo por pedido. */
@Injectable()
export class InventoryConsumptionHttpGateway extends InventoryConsumptionGateway {
    private readonly http = inject(HttpGateway);

    override async registerConsumption(orderId: string): Promise<Result<ConsumptionView>> {
        const result = await this.http.post<OrderConsumptionResponseDto>('/order-consumptions', { orderId });
        return result.map(toView);
    }

    override async getByOrder(orderId: string): Promise<Result<ConsumptionView | null>> {
        const result = await this.http.get<OrderConsumptionResponseDto>(
            `/order-consumptions/by-order/${orderId}`,
        );
        if (result.isFailure()) {
            return this.nullIfNotFound(result.notification());
        }
        return Result.success<ConsumptionView | null>(toView(result.value()));
    }

    private nullIfNotFound(notification: Notification): Result<ConsumptionView | null> {
        const code = notification.errors[0]?.code ?? '';
        if (code === 'inventory.consumption.not_found' || code === 'resource.notFound') {
            return Result.success<ConsumptionView | null>(null);
        }
        return Result.failure<ConsumptionView | null>(notification);
    }
}
