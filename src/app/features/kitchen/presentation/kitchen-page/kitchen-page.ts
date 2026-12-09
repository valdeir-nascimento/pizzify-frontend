import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Result } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { KitchenTicketView } from '../../application/common/views';
import { ProductionStatus } from '../../domain/production-status';
import { ProductionLifecycle } from '../../domain/production-lifecycle';
import { ListProductionQueueQuery } from '../../application/list-queue/list-queue.query';
import { ListProductionQueueUseCase } from '../../application/list-queue/list-queue.use-case';
import { StartPreparationCommand } from '../../application/start-preparation/start-preparation.command';
import { StartPreparationUseCase } from '../../application/start-preparation/start-preparation.use-case';
import { MarkReadyCommand } from '../../application/mark-ready/mark-ready.command';
import { MarkReadyUseCase } from '../../application/mark-ready/mark-ready.use-case';
import { CancelTicketCommand } from '../../application/cancel-ticket/cancel-ticket.command';
import { CancelTicketUseCase } from '../../application/cancel-ticket/cancel-ticket.use-case';
import {
    STATUS_FILTER_OPTIONS,
    StatusTone,
    productionStatusLabel,
    productionStatusTone,
} from '../kitchen-labels';
import { timeAgo } from './time-ago';

type StatusFilter = ProductionStatus | 'ALL';

@Component({
    selector: 'pz-kitchen-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzButton],
    templateUrl: './kitchen-page.html',
    styleUrl: './kitchen-page.scss',
})
export class KitchenPage implements OnInit {
    private readonly listQueue = inject(ListProductionQueueUseCase);
    private readonly startPreparation = inject(StartPreparationUseCase);
    private readonly markReadyUseCase = inject(MarkReadyUseCase);
    private readonly cancelTicket = inject(CancelTicketUseCase);

    readonly statusLabel = productionStatusLabel;
    readonly filterOptions = STATUS_FILTER_OPTIONS;

    readonly tickets = signal<readonly KitchenTicketView[]>([]);
    readonly statusFilter = signal<StatusFilter>('ALL');
    readonly loading = signal(false);
    readonly busyId = signal<string | null>(null);
    readonly generalError = signal('');

    readonly isEmpty = computed(() => this.tickets().length === 0);

    ngOnInit(): void {
        void this.reload();
    }

    async reload(): Promise<void> {
        this.loading.set(true);
        this.generalError.set('');
        const filter = this.statusFilter();
        const query = ListProductionQueueQuery.of({
            status: filter === 'ALL' ? undefined : filter,
            size: 100,
        });
        const result = await this.listQueue.execute(query);
        this.loading.set(false);
        result.fold(
            (pageView) => this.tickets.set(pageView.content),
            (notification) => {
                this.tickets.set([]);
                this.generalError.set(
                    notification.errors[0]?.message ?? 'Não foi possível carregar as comandas.',
                );
            },
        );
    }

    onFilterChange(event: Event): void {
        this.statusFilter.set((event.target as HTMLSelectElement).value as StatusFilter);
        void this.reload();
    }

    tone(status: ProductionStatus): StatusTone {
        return productionStatusTone(status);
    }

    canStart(ticket: KitchenTicketView): boolean {
        return ProductionLifecycle.podeIniciar(ticket.status);
    }

    canMarkReady(ticket: KitchenTicketView): boolean {
        return ProductionLifecycle.podeMarcarPronta(ticket.status);
    }

    canCancel(ticket: KitchenTicketView): boolean {
        return ProductionLifecycle.podeCancelar(ticket.status);
    }

    actionLabel(ticket: KitchenTicketView): string {
        return this.canStart(ticket) ? 'Começar preparo' : 'Marcar como pronto';
    }

    elapsed(ticket: KitchenTicketView): string {
        if (ticket.status === ProductionStatus.NA_FILA) {
            return timeAgo(ticket.openedAt);
        }
        if (ticket.status === ProductionStatus.NO_FORNO) {
            return timeAgo(ticket.startedAt);
        }
        return '';
    }

    shortId(id: string): string {
        return id.slice(0, 6);
    }

    async advance(ticket: KitchenTicketView): Promise<void> {
        if (this.canStart(ticket)) {
            await this.run(ticket, () =>
                this.startPreparation.execute(StartPreparationCommand.of(ticket.id)),
            );
            return;
        }
        if (this.canMarkReady(ticket)) {
            await this.run(ticket, () => this.markReadyUseCase.execute(MarkReadyCommand.of(ticket.id)));
        }
    }

    async cancel(ticket: KitchenTicketView): Promise<void> {
        if (!this.canCancel(ticket)) {
            return;
        }
        const confirmed = window.confirm(`Cancelar a comanda #${this.shortId(ticket.id)}?`);
        if (!confirmed) {
            return;
        }
        await this.run(ticket, () => this.cancelTicket.execute(CancelTicketCommand.of(ticket.id)));
    }

    /** Executa uma ação sobre a comanda; sucesso atualiza o card, falha informa e recarrega. */
    private async run(
        ticket: KitchenTicketView,
        action: () => Promise<Result<KitchenTicketView>>,
    ): Promise<void> {
        this.busyId.set(ticket.id);
        this.generalError.set('');
        const result = await action();
        this.busyId.set(null);
        await result.fold(
            async (updated) => {
                this.tickets.update((list) => list.map((t) => (t.id === updated.id ? updated : t)));
            },
            async (notification) => {
                const message =
                    notification.errors[0]?.message ?? 'Não foi possível atualizar a comanda.';
                // Conflito/transição inválida: recarrega para refletir o estado real e informa
                // (a mensagem é definida APÓS o reload, que limpa o erro ao iniciar).
                await this.reload();
                this.generalError.set(message);
            },
        );
    }
}
