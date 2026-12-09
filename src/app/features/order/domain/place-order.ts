import { DeliveryType } from './delivery-type';
import { AggregatedDomainError, DomainError } from './domain-error';
import { CustomerRef, ProductRef } from './refs';
import { Quantity } from './quantity';

export interface NewOrderItemInput {
    readonly productId: string;
    readonly quantity: number | string;
}

export interface NewOrderInput {
    readonly customerId: string;
    readonly deliveryType: DeliveryType;
    readonly addressId?: string | null;
    readonly items: readonly NewOrderItemInput[];
}

export interface DraftItem {
    readonly productId: string;
    readonly quantity: number;
}

export class OrderDraft {
    private constructor(
        readonly customerId: string,
        readonly deliveryType: DeliveryType,
        readonly addressId: string | null,
        readonly items: readonly DraftItem[],
    ) {}

    static of(input: NewOrderInput): OrderDraft {
        const errors: DomainError[] = [];

        let customerId = '';
        try {
            customerId = CustomerRef.of(input.customerId).value;
        } catch (error) {
            collect(errors, error);
        }

        const items: DraftItem[] = [];
        if (!input.items || input.items.length === 0) {
            errors.push(new DomainError('order.items.required', 'Adicione ao menos um item.', 'items'));
        } else {
            for (const item of input.items) {
                let productId = '';
                let quantity = 0;
                try {
                    productId = ProductRef.of(item.productId).value;
                } catch (error) {
                    collect(errors, error);
                }
                try {
                    quantity = Quantity.of(item.quantity).value;
                } catch (error) {
                    collect(errors, error);
                }
                if (productId !== '' && quantity > 0) {
                    items.push({ productId, quantity });
                }
            }
        }

        let addressId: string | null = null;
        if (input.deliveryType === DeliveryType.ENTREGA) {
            const raw = (input.addressId ?? '').trim();
            if (raw === '') {
                errors.push(
                    new DomainError('order.address.required', 'Selecione um endereço para entrega.', 'addressId'),
                );
            } else {
                addressId = raw;
            }
        }

        if (errors.length > 0) {
            throw new AggregatedDomainError(errors);
        }
        return new OrderDraft(customerId, input.deliveryType, addressId, items);
    }
}

function collect(errors: DomainError[], error: unknown): void {
    if (error instanceof DomainError) {
        errors.push(error);
        return;
    }
    throw error;
}
