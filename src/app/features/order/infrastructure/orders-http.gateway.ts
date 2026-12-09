import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { OrderDraft } from '../domain/place-order';
import { OrderPageView, OrderView } from '../application/common/views';
import { OrdersGateway } from '../application/ports/orders.gateway';
import { ListOrdersQuery } from '../application/list-orders/list-orders.query';
import { OrderStatusCodec } from './order-status-codec';
import { OrderMapper } from './order.mapper';
import { OrderPageDto, OrderResponseDto } from './order.dto';

@Injectable()
export class OrdersHttpGateway extends OrdersGateway {
    private readonly http = inject(HttpGateway);

    override async place(draft: OrderDraft): Promise<Result<OrderView>> {
        const result = await this.http.post<OrderResponseDto>('/orders', OrderMapper.toBody(draft));
        return result.map(OrderMapper.toView);
    }

    override async list(query: ListOrdersQuery): Promise<Result<OrderPageView>> {
        const params: Record<string, string | number> = { page: query.page, size: query.size };
        if (query.customerId) {
            params['customerId'] = query.customerId;
        }
        if (query.status) {
            params['status'] = OrderStatusCodec.toApiStatus(query.status);
        }
        const result = await this.http.get<OrderPageDto>('/orders', { params });
        return result.map(OrderMapper.toPageView);
    }

    override async get(id: string): Promise<Result<OrderView>> {
        const result = await this.http.get<OrderResponseDto>(`/orders/${id}`);
        return result.map(OrderMapper.toView);
    }

    override async advance(id: string): Promise<Result<OrderView>> {
        const result = await this.http.post<OrderResponseDto>(`/orders/${id}/advance`, {});
        return result.map(OrderMapper.toView);
    }

    override async cancel(id: string): Promise<Result<OrderView>> {
        const result = await this.http.post<OrderResponseDto>(`/orders/${id}/cancel`, {});
        return result.map(OrderMapper.toView);
    }
}
