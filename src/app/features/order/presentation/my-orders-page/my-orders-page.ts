import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CustomerLinkStore } from '@core/auth/customer-link-store';
import { PzButton } from '@shared/ui/button/pz-button';
import { OrderItemView, OrderView } from '../../application/common/views';
import { OrderStatus } from '../../domain/order-status';
import { ListOrdersQuery } from '../../application/list-orders/list-orders.query';
import { ListOrdersUseCase } from '../../application/list-orders/list-orders.use-case';
import { deliveryTypeLabel, orderStatusLabel } from '../order-labels';

@Component({
    selector: 'pz-my-orders-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, PzButton],
    templateUrl: './my-orders-page.html',
    styleUrl: './my-orders-page.scss',
})
export class MyOrdersPage implements OnInit {
    private readonly listOrders = inject(ListOrdersUseCase);
    private readonly link = inject(CustomerLinkStore);

    readonly statusLabel = orderStatusLabel;
    readonly typeLabel = deliveryTypeLabel;

    /** Tom do badge por status (mapeado a tokens semânticos). */
    statusTone(status: OrderStatus): string {
        switch (status) {
            case OrderStatus.ENTREGUE:
                return 'success';
            case OrderStatus.EM_PREPARO:
                return 'warning';
            case OrderStatus.CANCELADO:
                return 'danger';
            case OrderStatus.SAIU_PARA_ENTREGA:
            case OrderStatus.PRONTO_PARA_RETIRADA:
                return 'brand';
            default:
                return 'neutral';
        }
    }

    itemsSummary(items: readonly OrderItemView[]): string {
        return items.map((item) => `${item.quantity}× ${item.productName}`).join(', ');
    }

    readonly orders = signal<readonly OrderView[]>([]);
    readonly loading = signal(false);
    readonly customerId = signal<string | null>(null);
    readonly generalError = signal('');

    readonly hasLink = computed(() => this.customerId() !== null);

    ngOnInit(): void {
        this.customerId.set(this.link.currentCustomerId());
        if (this.hasLink()) {
            void this.load();
        }
    }

    private async load(): Promise<void> {
        const customerId = this.customerId();
        if (customerId === null) {
            return;
        }
        this.loading.set(true);
        this.generalError.set('');
        const result = await this.listOrders.execute(ListOrdersQuery.of({ customerId, size: 100 }));
        this.loading.set(false);
        result.fold(
            (pageView) => {
                const sorted = [...pageView.content].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
                this.orders.set(sorted);
            },
            (notification) => {
                this.orders.set([]);
                this.generalError.set(
                    notification.errors[0]?.message ?? 'Não foi possível carregar seus pedidos.',
                );
            },
        );
    }
}
