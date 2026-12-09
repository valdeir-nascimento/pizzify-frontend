export interface TicketItemResponseDto {
    readonly productId: string;
    readonly productName: string;
    readonly quantity: number;
}

export interface KitchenTicketResponseDto {
    readonly id: string;
    readonly orderId: string;
    readonly status: string;
    readonly items: readonly TicketItemResponseDto[];
    readonly openedAt: string;
    readonly startedAt: string | null;
    readonly readyAt: string | null;
    readonly cancelledAt: string | null;
}

export interface KitchenTicketPageDto {
    readonly content: readonly KitchenTicketResponseDto[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
