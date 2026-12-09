import { DeliveryType } from '../../domain/delivery-type';
import { OrderStatus } from '../../domain/order-status';
import { OrderDraft } from '../../domain/place-order';
import { OrderMapper } from '../order.mapper';
import { anOrderResponseBody } from '@testing/builders/order.builder';

describe('OrderMapper', () => {
    it('toView traduz status/tipo, mapeia Money e snapshots', () => {
        const view = OrderMapper.toView(anOrderResponseBody({ status: 'PREPARING', deliveryType: 'DELIVERY' }));
        expect(view.status).toBe(OrderStatus.EM_PREPARO);
        expect(view.deliveryType).toBe(DeliveryType.ENTREGA);
        expect(view.total.format()).toContain('79,80');
        expect(view.items[0].unitPrice.format()).toContain('39,90');
        expect(view.deliveryAddress?.city).toBe('São Paulo');
    });

    it('toView mantém endereço nulo em retirada', () => {
        const view = OrderMapper.toView(anOrderResponseBody({ deliveryType: 'PICKUP', deliveryAddress: null }));
        expect(view.deliveryAddress).toBeNull();
        expect(view.deliveryType).toBe(DeliveryType.RETIRADA);
    });

    it('toBody traduz o tipo e inclui endereço só em entrega', () => {
        const delivery = OrderMapper.toBody(
            OrderDraft.of({
                customerId: 'cus-1',
                deliveryType: DeliveryType.ENTREGA,
                addressId: 'addr-1',
                items: [{ productId: 'p1', quantity: 2 }],
            }),
        );
        expect(delivery).toEqual({
            customerId: 'cus-1',
            deliveryType: 'DELIVERY',
            addressId: 'addr-1',
            items: [{ productId: 'p1', quantity: 2 }],
        });

        const pickup = OrderMapper.toBody(
            OrderDraft.of({
                customerId: 'cus-1',
                deliveryType: DeliveryType.RETIRADA,
                items: [{ productId: 'p1', quantity: 1 }],
            }),
        );
        expect(pickup.deliveryType).toBe('PICKUP');
        expect(pickup.addressId).toBeUndefined();
    });
});
