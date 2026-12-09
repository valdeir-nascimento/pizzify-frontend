import { OrderStatus } from '../domain/order-status';

const API_TO_STATUS: Readonly<Record<string, OrderStatus>> = {
    RECEIVED: OrderStatus.RECEBIDO,
    PREPARING: OrderStatus.EM_PREPARO,
    OUT_FOR_DELIVERY: OrderStatus.SAIU_PARA_ENTREGA,
    READY_FOR_PICKUP: OrderStatus.PRONTO_PARA_RETIRADA,
    DELIVERED: OrderStatus.ENTREGUE,
    CANCELLED: OrderStatus.CANCELADO,
};

const STATUS_TO_API: Readonly<Record<OrderStatus, string>> = {
    [OrderStatus.RECEBIDO]: 'RECEIVED',
    [OrderStatus.EM_PREPARO]: 'PREPARING',
    [OrderStatus.SAIU_PARA_ENTREGA]: 'OUT_FOR_DELIVERY',
    [OrderStatus.PRONTO_PARA_RETIRADA]: 'READY_FOR_PICKUP',
    [OrderStatus.ENTREGUE]: 'DELIVERED',
    [OrderStatus.CANCELADO]: 'CANCELLED',
};

export const OrderStatusCodec = {
    toStatus(apiCode: string): OrderStatus {
        const status = API_TO_STATUS[apiCode];
        if (!status) {
            throw new Error(`Status de pedido desconhecido vindo da API: ${apiCode}`);
        }
        return status;
    },

    toApiStatus(status: OrderStatus): string {
        return STATUS_TO_API[status];
    },
};
