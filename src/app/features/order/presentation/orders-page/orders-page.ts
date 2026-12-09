import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PzButton } from '@shared/ui/button/pz-button';
import { ConsumptionView, CustomerOptionView, OrderView } from '../../application/common/views';
import { OrderStatus } from '../../domain/order-status';
import { DeliveryType } from '../../domain/delivery-type';
import { OrderLifecycle } from '../../domain/order-lifecycle';
import { ListOrdersQuery } from '../../application/list-orders/list-orders.query';
import { ListOrdersUseCase } from '../../application/list-orders/list-orders.use-case';
import { AdvanceOrderCommand } from '../../application/advance-order/advance-order.command';
import { AdvanceOrderUseCase } from '../../application/advance-order/advance-order.use-case';
import { DispatchToKitchenCommand } from '../../application/dispatch-to-kitchen/dispatch-to-kitchen.command';
import { DispatchToKitchenUseCase } from '../../application/dispatch-to-kitchen/dispatch-to-kitchen.use-case';
import { ConsumeStockCommand } from '../../application/consume-stock/consume-stock.command';
import { ConsumeStockUseCase } from '../../application/consume-stock/consume-stock.use-case';
import { GetConsumptionQuery } from '../../application/get-consumption/get-consumption.query';
import { GetConsumptionUseCase } from '../../application/get-consumption/get-consumption.use-case';
import { ListActiveCustomersUseCase } from '../../application/lookups/list-active-customers.use-case';
import { deliveryTypeLabel, orderStatusLabel } from '../order-labels';

interface BoardColumn {
    readonly status: OrderStatus;
    readonly label: string;
    readonly orders: readonly OrderView[];
}

const COLUMN_STATUSES: readonly OrderStatus[] = [
    OrderStatus.RECEBIDO,
    OrderStatus.EM_PREPARO,
    OrderStatus.SAIU_PARA_ENTREGA,
    OrderStatus.PRONTO_PARA_RETIRADA,
    OrderStatus.ENTREGUE,
    OrderStatus.CANCELADO,
];

@Component({
    selector: 'pz-orders-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzButton],
    templateUrl: './orders-page.html',
    styleUrl: './orders-page.scss',
})
export class OrdersPage implements OnInit {
    private readonly listOrders = inject(ListOrdersUseCase);
    private readonly advanceOrder = inject(AdvanceOrderUseCase);
    private readonly dispatchToKitchen = inject(DispatchToKitchenUseCase);
    private readonly consumeStock = inject(ConsumeStockUseCase);
    private readonly getConsumption = inject(GetConsumptionUseCase);
    private readonly listCustomers = inject(ListActiveCustomersUseCase);

    readonly statusLabel = orderStatusLabel;
    readonly typeLabel = deliveryTypeLabel;

    readonly orders = signal<readonly OrderView[]>([]);
    readonly customers = signal<readonly CustomerOptionView[]>([]);
    readonly loading = signal(false);
    readonly customerFilter = signal<string>('ALL');
    readonly busyId = signal<string | null>(null);
    readonly generalError = signal('');
    readonly dispatchNotice = signal('');
    readonly consumeNotice = signal('');
    readonly consumption = signal<ConsumptionView | null>(null);
    readonly consumptionOrderId = signal('');

    // Agrupa os pedidos em colunas por status (quadro kanban).
    readonly board = computed<readonly BoardColumn[]>(() => {
        const all = this.orders();
        return COLUMN_STATUSES.map((status) => ({
            status,
            label: orderStatusLabel(status),
            orders: all.filter((order) => order.status === status),
        }));
    });

    readonly isEmpty = computed(() => this.orders().length === 0);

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
        const result = await this.listOrders.execute(ListOrdersQuery.of({ customerId, size: 100 }));
        this.loading.set(false);
        result.fold(
            (pageView) => this.orders.set(pageView.content),
            (notification) => {
                this.orders.set([]);
                this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível carregar os pedidos.');
            },
        );
    }

    onCustomerChange(event: Event): void {
        this.customerFilter.set((event.target as HTMLSelectElement).value);
        void this.reload();
    }

    canAdvance(order: OrderView): boolean {
        return OrderLifecycle.podeAvancar(order.status, order.deliveryType);
    }

    hasActions(order: OrderView): boolean {
        return this.canAdvance(order) || this.canDispatch(order) || this.canConsume(order);
    }

    actionLabel(order: OrderView): string {
        switch (order.status) {
            case OrderStatus.RECEBIDO:
                return 'Preparar';
            case OrderStatus.EM_PREPARO:
                return order.deliveryType === DeliveryType.ENTREGA ? 'Despachar' : 'Marcar pronto';
            default:
                return 'Entregue';
        }
    }

    time(createdAt: string): string {
        const date = new Date(createdAt);
        return Number.isNaN(date.getTime())
            ? ''
            : date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }

    shortId(id: string): string {
        return id.slice(0, 6);
    }

    itemsSummary(order: OrderView): string {
        return order.items.map((item) => `${item.quantity}× ${item.productName}`).join(', ');
    }

    async advance(order: OrderView): Promise<void> {
        this.busyId.set(order.id);
        this.generalError.set('');
        const result = await this.advanceOrder.execute(AdvanceOrderCommand.of(order.id));
        this.busyId.set(null);
        await result.fold(
            async (updated) => {
                this.orders.update((list) => list.map((o) => (o.id === updated.id ? updated : o)));
            },
            async (notification) => {
                const code = notification.errors[0]?.code ?? '';
                // Conflito: o pedido mudou no servidor; recarrega o quadro.
                if (code === 'order.transition.invalid' || code === 'concurrent_modification') {
                    await this.reload();
                } else {
                    this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível avançar o pedido.');
                }
            },
        );
    }

    canDispatch(order: OrderView): boolean {
        return order.status === OrderStatus.EM_PREPARO;
    }

    async dispatch(order: OrderView): Promise<void> {
        this.busyId.set(order.id);
        this.dispatchNotice.set('');
        this.generalError.set('');
        const result = await this.dispatchToKitchen.execute(DispatchToKitchenCommand.of(order.id));
        this.busyId.set(null);
        result.fold(
            () => this.dispatchNotice.set(`Pedido #${this.shortId(order.id)} enviado para a cozinha.`),
            (notification) =>
                this.generalError.set(
                    notification.errors[0]?.message ?? 'Não foi possível enviar para a cozinha.',
                ),
        );
    }

    canConsume(order: OrderView): boolean {
        return order.status !== OrderStatus.RECEBIDO && order.status !== OrderStatus.CANCELADO;
    }

    async consume(order: OrderView): Promise<void> {
        this.busyId.set(order.id);
        this.consumeNotice.set('');
        this.generalError.set('');
        const result = await this.consumeStock.execute(ConsumeStockCommand.of(order.id));
        this.busyId.set(null);
        result.fold(
            (view) => {
                this.consumeNotice.set(`Baixa de estoque registrada para o pedido #${this.shortId(order.id)}.`);
                this.consumption.set(view);
                this.consumptionOrderId.set(order.id);
            },
            (notification) =>
                this.generalError.set(
                    notification.errors[0]?.message ?? 'Não foi possível dar baixa no estoque.',
                ),
        );
    }

    async viewConsumption(order: OrderView): Promise<void> {
        this.busyId.set(order.id);
        this.generalError.set('');
        this.consumeNotice.set('');
        const result = await this.getConsumption.execute(GetConsumptionQuery.of(order.id));
        this.busyId.set(null);
        result.fold(
            (view) => {
                if (view) {
                    this.consumption.set(view);
                    this.consumptionOrderId.set(order.id);
                } else {
                    this.consumeNotice.set(`Pedido #${this.shortId(order.id)} ainda não teve baixa de estoque.`);
                }
            },
            (notification) =>
                this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível consultar o consumo.'),
        );
    }

    closeConsumption(): void {
        this.consumption.set(null);
        this.consumptionOrderId.set('');
    }

    customerName(id: string): string {
        return this.customers().find((c) => c.id === id)?.name ?? '—';
    }

    private async loadCustomers(): Promise<void> {
        const result = await this.listCustomers.execute();
        result.fold(
            (customers) => this.customers.set(customers),
            () => this.customers.set([]),
        );
    }
}
