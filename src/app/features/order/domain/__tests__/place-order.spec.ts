import { DeliveryType } from '../delivery-type';
import { AggregatedDomainError } from '../domain-error';
import { OrderDraft } from '../place-order';

describe('OrderDraft.of', () => {
    const items = [{ productId: 'prod-1', quantity: 2 }];

    it('monta rascunho de entrega com endereço', () => {
        const draft = OrderDraft.of({
            customerId: 'cus-1',
            deliveryType: DeliveryType.ENTREGA,
            addressId: 'addr-1',
            items,
        });
        expect(draft.customerId).toBe('cus-1');
        expect(draft.addressId).toBe('addr-1');
        expect(draft.items).toEqual([{ productId: 'prod-1', quantity: 2 }]);
    });

    it('retirada ignora o endereço', () => {
        const draft = OrderDraft.of({
            customerId: 'cus-1',
            deliveryType: DeliveryType.RETIRADA,
            addressId: 'addr-1',
            items,
        });
        expect(draft.addressId).toBeNull();
    });

    it('entrega sem endereço acumula order.address.required', () => {
        try {
            OrderDraft.of({ customerId: 'cus-1', deliveryType: DeliveryType.ENTREGA, items });
            throw new Error('deveria falhar');
        } catch (e) {
            expect(e).toBeInstanceOf(AggregatedDomainError);
            expect((e as AggregatedDomainError).errors.map((x) => x.code)).toContain('order.address.required');
        }
    });

    it('sem itens e sem cliente acumula todos os erros de uma vez', () => {
        try {
            OrderDraft.of({ customerId: '', deliveryType: DeliveryType.RETIRADA, items: [] });
            throw new Error('deveria falhar');
        } catch (e) {
            const codes = (e as AggregatedDomainError).errors.map((x) => x.code);
            expect(codes).toContain('order.customer.required');
            expect(codes).toContain('order.items.required');
        }
    });

    it('item com quantidade inválida acumula order.item.quantity.invalid', () => {
        try {
            OrderDraft.of({
                customerId: 'cus-1',
                deliveryType: DeliveryType.RETIRADA,
                items: [{ productId: 'prod-1', quantity: 0 }],
            });
            throw new Error('deveria falhar');
        } catch (e) {
            expect((e as AggregatedDomainError).errors.map((x) => x.code)).toContain(
                'order.item.quantity.invalid',
            );
        }
    });
});
