import { DeliveryType } from '../domain/delivery-type';
import { OrderStatus } from '../domain/order-status';

const STATUS_LABELS: Readonly<Record<OrderStatus, string>> = {
    [OrderStatus.RECEBIDO]: 'Recebido',
    [OrderStatus.EM_PREPARO]: 'Em preparo',
    [OrderStatus.SAIU_PARA_ENTREGA]: 'Saiu para entrega',
    [OrderStatus.PRONTO_PARA_RETIRADA]: 'Pronto para retirada',
    [OrderStatus.ENTREGUE]: 'Entregue',
    [OrderStatus.CANCELADO]: 'Cancelado',
};

const TYPE_LABELS: Readonly<Record<DeliveryType, string>> = {
    [DeliveryType.ENTREGA]: 'Entrega',
    [DeliveryType.RETIRADA]: 'Retirada',
};

export function orderStatusLabel(status: OrderStatus): string {
    return STATUS_LABELS[status];
}

export function deliveryTypeLabel(type: DeliveryType): string {
    return TYPE_LABELS[type];
}

export const ORDER_STATUS_OPTIONS: readonly OrderStatus[] = [
    OrderStatus.RECEBIDO,
    OrderStatus.EM_PREPARO,
    OrderStatus.SAIU_PARA_ENTREGA,
    OrderStatus.PRONTO_PARA_RETIRADA,
    OrderStatus.ENTREGUE,
    OrderStatus.CANCELADO,
];
