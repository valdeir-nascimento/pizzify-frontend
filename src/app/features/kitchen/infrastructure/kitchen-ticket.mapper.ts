import { KitchenQueuePageView, KitchenTicketView } from '../application/common/views';
import { ProductionStatusCodec } from './production-status-codec';
import { KitchenTicketPageDto, KitchenTicketResponseDto } from './kitchen-ticket.dto';

export const KitchenTicketMapper = {
    toView(dto: KitchenTicketResponseDto): KitchenTicketView {
        return {
            id: dto.id,
            orderId: dto.orderId,
            status: ProductionStatusCodec.toStatus(dto.status),
            items: dto.items.map((item) => ({
                productId: item.productId,
                productName: item.productName,
                quantity: item.quantity,
            })),
            openedAt: dto.openedAt,
            startedAt: dto.startedAt ?? null,
            readyAt: dto.readyAt ?? null,
            cancelledAt: dto.cancelledAt ?? null,
        };
    },

    toPageView(dto: KitchenTicketPageDto): KitchenQueuePageView {
        return {
            content: dto.content.map((item) => KitchenTicketMapper.toView(item)),
            page: dto.page,
            size: dto.size,
            totalElements: dto.totalElements,
            totalPages: dto.totalPages,
        };
    },
};
