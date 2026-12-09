import { ProductionStatus } from '../../domain/production-status';

export interface TicketItemView {
    readonly productId: string;
    readonly productName: string;
    readonly quantity: number;
}

export interface KitchenTicketView {
    readonly id: string;
    readonly orderId: string;
    readonly status: ProductionStatus;
    readonly items: readonly TicketItemView[];
    readonly openedAt: string;
    readonly startedAt: string | null;
    readonly readyAt: string | null;
    readonly cancelledAt: string | null;
}

export interface KitchenQueuePageView {
    readonly content: readonly KitchenTicketView[];
    readonly page: number;
    readonly size: number;
    readonly totalElements: number;
    readonly totalPages: number;
}
