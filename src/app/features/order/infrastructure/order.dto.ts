/** DTOs crus do backend 005 (pedidos) + leituras de apoio (contextos 001/002/004). */

export interface PlaceOrderItemRequestDto {
    readonly productId: string;
    readonly quantity: number;
}

export interface PlaceOrderRequestDto {
    readonly customerId: string;
    readonly deliveryType: string;
    readonly addressId?: string | null;
    readonly items: readonly PlaceOrderItemRequestDto[];
}

export interface OrderItemResponseDto {
    readonly productId: string;
    readonly productName: string;
    readonly unitPrice: number;
    readonly quantity: number;
    readonly subtotal: number;
}

export interface DeliveryAddressResponseDto {
    readonly street: string;
    readonly number: string;
    readonly complement: string | null;
    readonly district: string;
    readonly city: string;
    readonly state: string;
    readonly zipCode: string;
}

export interface OrderResponseDto {
    readonly id: string;
    readonly customerId: string;
    readonly customerName: string;
    readonly customerPhone: string;
    readonly deliveryType: string;
    readonly deliveryAddress: DeliveryAddressResponseDto | null;
    readonly items: readonly OrderItemResponseDto[];
    readonly total: number;
    readonly status: string;
    readonly createdAt: string;
    readonly updatedAt: string;
}

export interface OrderPageDto {
    readonly content: readonly OrderResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

/* Leituras de apoio (apenas os campos usados). */

export interface CustomerLookupDto {
    readonly id: string;
    readonly name: string;
    readonly phone: string | null;
    readonly status: string;
}

export interface CustomerLookupPageDto {
    readonly content: readonly CustomerLookupDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}

export interface AddressLookupDto {
    readonly id: string;
    readonly street: string;
    readonly number: string;
    readonly complement: string | null;
    readonly district: string;
    readonly city: string;
    readonly state: string;
    readonly zipCode: string;
}

export interface ProductLookupDto {
    readonly id: string;
    readonly name: string;
    readonly price: number;
    readonly availability: string;
}

export interface ProductLookupPageDto {
    readonly content: readonly ProductLookupDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
