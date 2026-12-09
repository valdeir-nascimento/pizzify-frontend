import { DeliveryType } from '../../domain/delivery-type';
import { OrderStatus } from '../../domain/order-status';
import { DeliveryTypeCodec } from '../delivery-type-codec';
import { OrderStatusCodec } from '../order-status-codec';

describe('OrderStatusCodec', () => {
    it('traduz EN→PT e PT→EN em todos os estados', () => {
        const pairs: [string, OrderStatus][] = [
            ['RECEIVED', OrderStatus.RECEBIDO],
            ['PREPARING', OrderStatus.EM_PREPARO],
            ['OUT_FOR_DELIVERY', OrderStatus.SAIU_PARA_ENTREGA],
            ['READY_FOR_PICKUP', OrderStatus.PRONTO_PARA_RETIRADA],
            ['DELIVERED', OrderStatus.ENTREGUE],
            ['CANCELLED', OrderStatus.CANCELADO],
        ];
        for (const [api, status] of pairs) {
            expect(OrderStatusCodec.toStatus(api)).toBe(status);
            expect(OrderStatusCodec.toApiStatus(status)).toBe(api);
        }
    });

    it('lança para status desconhecido', () => {
        expect(() => OrderStatusCodec.toStatus('WAT')).toThrow();
    });
});

describe('DeliveryTypeCodec', () => {
    it('traduz DELIVERY/PICKUP ↔ ENTREGA/RETIRADA', () => {
        expect(DeliveryTypeCodec.toType('DELIVERY')).toBe(DeliveryType.ENTREGA);
        expect(DeliveryTypeCodec.toType('PICKUP')).toBe(DeliveryType.RETIRADA);
        expect(DeliveryTypeCodec.toApiType(DeliveryType.ENTREGA)).toBe('DELIVERY');
        expect(DeliveryTypeCodec.toApiType(DeliveryType.RETIRADA)).toBe('PICKUP');
    });
});
