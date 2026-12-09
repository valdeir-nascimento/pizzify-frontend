import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Location } from '@angular/common';
import { SessionStore } from '@core/auth/session-store';
import { STAFF_ROLES } from '@core/auth/role';
import { PzButton } from '@shared/ui/button/pz-button';
import { PzPanel } from '@shared/ui/card/pz-panel';
import { OrderView } from '../../application/common/views';
import { OrderLifecycle } from '../../domain/order-lifecycle';
import { GetOrderQuery } from '../../application/get-order/get-order.query';
import { GetOrderUseCase } from '../../application/get-order/get-order.use-case';
import { AdvanceOrderCommand } from '../../application/advance-order/advance-order.command';
import { AdvanceOrderUseCase } from '../../application/advance-order/advance-order.use-case';
import { CancelOrderCommand } from '../../application/cancel-order/cancel-order.command';
import { CancelOrderUseCase } from '../../application/cancel-order/cancel-order.use-case';
import { deliveryTypeLabel, orderStatusLabel } from '../order-labels';

const ACTION_MESSAGES: Readonly<Record<string, string>> = {
    'order.transition.invalid': 'O pedido já está em estado final.',
    'order.cancel.not_allowed': 'Este pedido não pode mais ser cancelado.',
    concurrent_modification: 'O pedido mudou; recarregamos o estado atual.',
    'order.not_found': 'Pedido não encontrado.',
};

@Component({
    selector: 'pz-order-detail-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzPanel, PzButton],
    templateUrl: './order-detail-page.html',
    styleUrl: './order-detail-page.scss',
})
export class OrderDetailPage implements OnInit {
    private readonly getOrder = inject(GetOrderUseCase);
    private readonly advanceOrder = inject(AdvanceOrderUseCase);
    private readonly cancelOrder = inject(CancelOrderUseCase);
    private readonly session = inject(SessionStore);
    private readonly location = inject(Location);

    readonly statusLabel = orderStatusLabel;
    readonly typeLabel = deliveryTypeLabel;

    readonly id = input<string>();

    readonly order = signal<OrderView | null>(null);
    readonly loading = signal(false);
    readonly busy = signal(false);
    readonly notice = signal('');
    readonly generalError = signal('');

    readonly isStaff = computed(() => this.session.hasAnyRole(STAFF_ROLES));
    readonly canAdvance = computed(() => {
        const order = this.order();
        return order !== null && this.isStaff() && OrderLifecycle.podeAvancar(order.status, order.deliveryType);
    });
    readonly canCancel = computed(() => {
        const order = this.order();
        return order !== null && this.isStaff() && OrderLifecycle.podeCancelar(order.status);
    });

    ngOnInit(): void {
        void this.load();
    }

    goBack(): void {
        this.location.back();
    }

    async onAdvance(): Promise<void> {
        const id = this.id();
        if (!id) {
            return;
        }
        await this.runAction(() => this.advanceOrder.execute(AdvanceOrderCommand.of(id)));
    }

    async onCancel(): Promise<void> {
        const id = this.id();
        if (!id) {
            return;
        }
        await this.runAction(() => this.cancelOrder.execute(CancelOrderCommand.of(id)));
    }

    private async runAction(action: () => Promise<import('@core/result').Result<OrderView>>): Promise<void> {
        this.notice.set('');
        this.generalError.set('');
        this.busy.set(true);
        const result = await action();
        this.busy.set(false);
        await result.fold(
            async (order) => {
                this.order.set(order);
            },
            async (notification) => {
                const code = notification.errors[0]?.code ?? '';
                this.generalError.set(ACTION_MESSAGES[code] ?? notification.errors[0]?.message ?? 'Não foi possível concluir a operação.');
                // Em conflito, recarrega para refletir o estado vigente do backend.
                if (code === 'order.transition.invalid' || code === 'order.cancel.not_allowed' || code === 'concurrent_modification') {
                    await this.load();
                }
            },
        );
    }

    private async load(): Promise<void> {
        const id = this.id();
        if (!id) {
            return;
        }
        this.loading.set(true);
        const result = await this.getOrder.execute(GetOrderQuery.of(id));
        this.loading.set(false);
        result.fold(
            (order) => this.order.set(order),
            (notification) => {
                this.order.set(null);
                this.generalError.set(
                    ACTION_MESSAGES[notification.errors[0]?.code ?? ''] ?? 'Pedido não encontrado.',
                );
            },
        );
    }
}
