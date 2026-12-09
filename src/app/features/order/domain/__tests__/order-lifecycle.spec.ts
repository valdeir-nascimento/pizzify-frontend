import { DeliveryType } from '../delivery-type';
import { OrderLifecycle } from '../order-lifecycle';
import { OrderStatus } from '../order-status';

describe('OrderLifecycle', () => {
    it('fluxo de entrega avança até entregue', () => {
        expect(OrderLifecycle.proximaEtapa(OrderStatus.RECEBIDO, DeliveryType.ENTREGA)).toBe(OrderStatus.EM_PREPARO);
        expect(OrderLifecycle.proximaEtapa(OrderStatus.EM_PREPARO, DeliveryType.ENTREGA)).toBe(
            OrderStatus.SAIU_PARA_ENTREGA,
        );
        expect(OrderLifecycle.proximaEtapa(OrderStatus.SAIU_PARA_ENTREGA, DeliveryType.ENTREGA)).toBe(
            OrderStatus.ENTREGUE,
        );
        expect(OrderLifecycle.proximaEtapa(OrderStatus.ENTREGUE, DeliveryType.ENTREGA)).toBeNull();
    });

    it('fluxo de retirada usa pronto para retirada', () => {
        expect(OrderLifecycle.proximaEtapa(OrderStatus.EM_PREPARO, DeliveryType.RETIRADA)).toBe(
            OrderStatus.PRONTO_PARA_RETIRADA,
        );
        expect(OrderLifecycle.proximaEtapa(OrderStatus.PRONTO_PARA_RETIRADA, DeliveryType.RETIRADA)).toBe(
            OrderStatus.ENTREGUE,
        );
    });

    it('cancelável só em recebido/em preparo', () => {
        expect(OrderLifecycle.podeCancelar(OrderStatus.RECEBIDO)).toBe(true);
        expect(OrderLifecycle.podeCancelar(OrderStatus.EM_PREPARO)).toBe(true);
        expect(OrderLifecycle.podeCancelar(OrderStatus.SAIU_PARA_ENTREGA)).toBe(false);
        expect(OrderLifecycle.podeCancelar(OrderStatus.ENTREGUE)).toBe(false);
    });

    it('terminal não avança', () => {
        expect(OrderLifecycle.ehTerminal(OrderStatus.CANCELADO)).toBe(true);
        expect(OrderLifecycle.podeAvancar(OrderStatus.CANCELADO, DeliveryType.ENTREGA)).toBe(false);
        expect(OrderLifecycle.podeAvancar(OrderStatus.RECEBIDO, DeliveryType.RETIRADA)).toBe(true);
    });
});
