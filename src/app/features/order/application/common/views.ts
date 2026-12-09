import { DeliveryType } from '../../domain/delivery-type';
import { Money } from '../../domain/money';
import { OrderStatus } from '../../domain/order-status';

export interface OrderItemView {
    readonly productId: string;
    readonly productName: string;
    readonly unitPrice: Money;
    readonly quantity: number;
    readonly subtotal: Money;
}

export interface DeliveryAddressView {
    readonly street: string;
    readonly number: string;
    readonly complement: string | null;
    readonly district: string;
    readonly city: string;
    readonly state: string;
    readonly zipCode: string;
}

export interface OrderView {
    readonly id: string;
    readonly customerId: string;
    readonly customerName: string;
    readonly customerPhone: string;
    readonly deliveryType: DeliveryType;
    readonly deliveryAddress: DeliveryAddressView | null;
    readonly items: readonly OrderItemView[];
    readonly total: Money;
    readonly status: OrderStatus;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface OrderPageView {
    readonly content: readonly OrderView[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

export interface CustomerOptionView {
    readonly id: string;
    readonly name: string;
    readonly phone: string | null;
}

export interface AddressOptionView {
    readonly id: string;
    readonly label: string;
}

export interface ProductOptionView {
    readonly id: string;
    readonly name: string;
    readonly price: Money;
}

/** Linha do consumo de estoque de um pedido (baixa por pedido, feature 025/011). */
export interface ConsumptionLineView {
    readonly productId: string;
    readonly stockItemId: string | null;
    readonly quantity: number | null;
    readonly ignored: boolean;
}

/** Snapshot da baixa de estoque de um pedido (ACL de escrita/leitura do inventory). */
export interface ConsumptionView {
    readonly id: string;
    readonly orderId: string;
    readonly consumedAt: string;
    readonly lines: readonly ConsumptionLineView[];
}
