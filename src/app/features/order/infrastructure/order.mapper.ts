import { Money } from '../domain/money';
import { OrderDraft } from '../domain/place-order';
import { OrderPageView, OrderView } from '../application/common/views';
import { DeliveryTypeCodec } from './delivery-type-codec';
import { OrderStatusCodec } from './order-status-codec';
import { OrderPageDto, OrderResponseDto, PlaceOrderRequestDto } from './order.dto';

export const OrderMapper = {
    toView(dto: OrderResponseDto): OrderView {
        return {
            id: dto.id,
            customerId: dto.customerId,
            customerName: dto.customerName,
            customerPhone: dto.customerPhone,
            deliveryType: DeliveryTypeCodec.toType(dto.deliveryType),
            deliveryAddress: dto.deliveryAddress
                ? {
                      street: dto.deliveryAddress.street,
                      number: dto.deliveryAddress.number,
                      complement: dto.deliveryAddress.complement ?? null,
                      district: dto.deliveryAddress.district,
                      city: dto.deliveryAddress.city,
                      state: dto.deliveryAddress.state,
                      zipCode: dto.deliveryAddress.zipCode,
                  }
                : null,
            items: dto.items.map((item) => ({
                productId: item.productId,
                productName: item.productName,
                unitPrice: Money.of(item.unitPrice),
                quantity: item.quantity,
                subtotal: Money.of(item.subtotal),
            })),
            total: Money.of(dto.total),
            status: OrderStatusCodec.toStatus(dto.status),
            createdAt: dto.createdAt,
            updatedAt: dto.updatedAt,
        };
    },

    toPageView(dto: OrderPageDto): OrderPageView {
        return {
            content: dto.content.map((item) => OrderMapper.toView(item)),
            page: dto.page,
            size: dto.size,
            totalElements: dto.totalElements,
            totalPages: dto.totalPages,
        };
    },

    toBody(draft: OrderDraft): PlaceOrderRequestDto {
        return {
            customerId: draft.customerId,
            deliveryType: DeliveryTypeCodec.toApiType(draft.deliveryType),
            addressId: draft.addressId ?? undefined,
            items: draft.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        };
    },
};
