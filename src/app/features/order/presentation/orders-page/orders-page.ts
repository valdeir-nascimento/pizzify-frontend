import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { CustomerOptionView, OrderView } from '../../application/common/views';
import { OrderStatus } from '../../domain/order-status';
import { ListOrdersQuery } from '../../application/list-orders/list-orders.query';
import { ListOrdersUseCase } from '../../application/list-orders/list-orders.use-case';
import { ListActiveCustomersUseCase } from '../../application/lookups/list-active-customers.use-case';
import { deliveryTypeLabel, orderStatusLabel } from '../order-labels';

type StatusFilter = 'ALL' | OrderStatus;

@Component({
    selector: 'pz-orders-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzPanel, PzButton],
    templateUrl: './orders-page.html',
    styleUrl: './orders-page.scss',
})
export class OrdersPage implements OnInit {
    private readonly listOrders = inject(ListOrdersUseCase);
    private readonly listCustomers = inject(ListActiveCustomersUseCase);

    readonly OrderStatus = OrderStatus;
    readonly statusLabel = orderStatusLabel;
    readonly typeLabel = deliveryTypeLabel;

    readonly orders = signal<readonly OrderView[]>([]);
    readonly customers = signal<readonly CustomerOptionView[]>([]);
    readonly loading = signal(false);
    readonly customerFilter = signal<string>('ALL');
    readonly statusFilter = signal<StatusFilter>('ALL');
    readonly page = signal(0);
    readonly totalPages = signal(0);
    readonly generalError = signal('');

    readonly hasPrev = computed(() => this.page() > 0);
    readonly hasNext = computed(() => this.page() + 1 < this.totalPages());
    readonly statusOptions: readonly OrderStatus[] = [
        OrderStatus.RECEBIDO,
        OrderStatus.EM_PREPARO,
        OrderStatus.SAIU_PARA_ENTREGA,
        OrderStatus.PRONTO_PARA_RETIRADA,
        OrderStatus.ENTREGUE,
        OrderStatus.CANCELADO,
    ];

    ngOnInit(): void {
        void this.init();
    }

    private async init(): Promise<void> {
        await this.loadCustomers();
        await this.reload();
    }

    async reload(): Promise<void> {
        this.loading.set(true);
        this.generalError.set('');
        const customerValue = this.customerFilter();
        const customerId = customerValue === 'ALL' ? undefined : customerValue;
        const statusValue = this.statusFilter();
        const status = statusValue === 'ALL' ? undefined : statusValue;
        const result = await this.listOrders.execute(
            ListOrdersQuery.of({ customerId, status, page: this.page() }),
        );
        this.loading.set(false);
        result.fold(
            (pageView) => {
                this.orders.set(pageView.content);
                this.totalPages.set(pageView.totalPages);
            },
            (notification) => {
                this.orders.set([]);
                this.totalPages.set(0);
                this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível carregar os pedidos.');
            },
        );
    }

    onCustomerChange(event: Event): void {
        this.customerFilter.set((event.target as HTMLSelectElement).value);
        this.page.set(0);
        void this.reload();
    }

    setStatusFilter(value: StatusFilter): void {
        this.statusFilter.set(value);
        this.page.set(0);
        void this.reload();
    }

    customerName(id: string): string {
        return this.customers().find((c) => c.id === id)?.name ?? '—';
    }

    prev(): void {
        if (this.hasPrev()) {
            this.page.update((p) => p - 1);
            void this.reload();
        }
    }

    next(): void {
        if (this.hasNext()) {
            this.page.update((p) => p + 1);
            void this.reload();
        }
    }

    private async loadCustomers(): Promise<void> {
        const result = await this.listCustomers.execute();
        result.fold(
            (customers) => this.customers.set(customers),
            () => this.customers.set([]),
        );
    }
}
