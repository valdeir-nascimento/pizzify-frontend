import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { KitchenQueuePageView, KitchenTicketView } from '../application/common/views';
import { KitchenGateway } from '../application/ports/kitchen.gateway';
import { ListProductionQueueQuery } from '../application/list-queue/list-queue.query';
import { ProductionStatusCodec } from './production-status-codec';
import { KitchenTicketMapper } from './kitchen-ticket.mapper';
import { KitchenTicketPageDto, KitchenTicketResponseDto } from './kitchen-ticket.dto';

@Injectable()
export class KitchenHttpGateway extends KitchenGateway {
    private readonly http = inject(HttpGateway);

    override async queue(query: ListProductionQueueQuery): Promise<Result<KitchenQueuePageView>> {
        const params: Record<string, string | number> = { page: query.page, size: query.size };
        if (query.status) {
            params['status'] = ProductionStatusCodec.toApiStatus(query.status);
        }
        const result = await this.http.get<KitchenTicketPageDto>('/kitchen/tickets', { params });
        return result.map(KitchenTicketMapper.toPageView);
    }

    override async getByOrder(orderId: string): Promise<Result<KitchenTicketView>> {
        const result = await this.http.get<KitchenTicketResponseDto>(`/kitchen/tickets/by-order/${orderId}`);
        return result.map(KitchenTicketMapper.toView);
    }

    override async start(ticketId: string): Promise<Result<KitchenTicketView>> {
        const result = await this.http.post<KitchenTicketResponseDto>(`/kitchen/tickets/${ticketId}/start`, {});
        return result.map(KitchenTicketMapper.toView);
    }

    override async ready(ticketId: string): Promise<Result<KitchenTicketView>> {
        const result = await this.http.post<KitchenTicketResponseDto>(`/kitchen/tickets/${ticketId}/ready`, {});
        return result.map(KitchenTicketMapper.toView);
    }

    override async cancel(ticketId: string): Promise<Result<KitchenTicketView>> {
        const result = await this.http.post<KitchenTicketResponseDto>(`/kitchen/tickets/${ticketId}/cancel`, {});
        return result.map(KitchenTicketMapper.toView);
    }
}
