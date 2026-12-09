import { DeliveryType } from './delivery-type';
import { OrderStatus } from './order-status';

/**
 * Regras do ciclo de vida do pedido (uma etapa por vez, sem retrocesso). A verdade
 * final é do backend; isto permite à interface oferecer apenas ações válidas.
 *
 *   ENTREGA:  RECEBIDO → EM_PREPARO → SAIU_PARA_ENTREGA → ENTREGUE
 *   RETIRADA: RECEBIDO → EM_PREPARO → PRONTO_PARA_RETIRADA → ENTREGUE
 *   CANCELADO: alcançável só de RECEBIDO/EM_PREPARO.
 */

const DELIVERY_FLOW: readonly OrderStatus[] = [
    OrderStatus.RECEBIDO,
    OrderStatus.EM_PREPARO,
    OrderStatus.SAIU_PARA_ENTREGA,
    OrderStatus.ENTREGUE,
];

const PICKUP_FLOW: readonly OrderStatus[] = [
    OrderStatus.RECEBIDO,
    OrderStatus.EM_PREPARO,
    OrderStatus.PRONTO_PARA_RETIRADA,
    OrderStatus.ENTREGUE,
];

export const OrderLifecycle = {
    /** Próxima etapa conforme o tipo, ou `null` quando terminal/fora do fluxo. */
    proximaEtapa(status: OrderStatus, tipo: DeliveryType): OrderStatus | null {
        if (OrderLifecycle.ehTerminal(status)) {
            return null;
        }
        const flow = tipo === DeliveryType.ENTREGA ? DELIVERY_FLOW : PICKUP_FLOW;
        const index = flow.indexOf(status);
        if (index < 0 || index >= flow.length - 1) {
            return null;
        }
        return flow[index + 1];
    },

    podeCancelar(status: OrderStatus): boolean {
        return status === OrderStatus.RECEBIDO || status === OrderStatus.EM_PREPARO;
    },

    ehTerminal(status: OrderStatus): boolean {
        return status === OrderStatus.ENTREGUE || status === OrderStatus.CANCELADO;
    },

    podeAvancar(status: OrderStatus, tipo: DeliveryType): boolean {
        return OrderLifecycle.proximaEtapa(status, tipo) !== null;
    },
};
