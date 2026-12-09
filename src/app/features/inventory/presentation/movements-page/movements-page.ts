import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MovementView } from '../../application/common/views';
import { MovementType, movementSign } from '../../domain/movement-type';
import { ListMovementsQuery } from '../../application/list-movements/list-movements.query';
import { ListMovementsUseCase } from '../../application/list-movements/list-movements.use-case';
import { formatQuantity, movementTypeLabel } from '../inventory-labels';

type TypeFilter = MovementType | 'ALL';

@Component({
    selector: 'pz-movements-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink],
    templateUrl: './movements-page.html',
    styleUrl: './movements-page.scss',
})
export class MovementsPage implements OnInit {
    private readonly route = inject(ActivatedRoute);
    private readonly listMovements = inject(ListMovementsUseCase);

    readonly typeLabel = movementTypeLabel;
    readonly typeOptions: readonly MovementType[] = [
        MovementType.ENTRADA,
        MovementType.SAIDA,
        MovementType.AJUSTE,
        MovementType.PERDA,
    ];

    private readonly stockItemId = this.route.snapshot.paramMap.get('id') ?? '';

    readonly movements = signal<readonly MovementView[]>([]);
    readonly loading = signal(false);
    readonly generalError = signal('');

    readonly typeFilter = signal<TypeFilter>('ALL');
    readonly from = signal('');
    readonly to = signal('');

    readonly isEmpty = computed(() => this.movements().length === 0);

    ngOnInit(): void {
        void this.reload();
    }

    async reload(): Promise<void> {
        this.loading.set(true);
        this.generalError.set('');
        const type = this.typeFilter();
        const query = ListMovementsQuery.of({
            stockItemId: this.stockItemId,
            type: type === 'ALL' ? undefined : type,
            from: this.from() ? new Date(this.from()).toISOString() : undefined,
            to: this.to() ? new Date(this.to()).toISOString() : undefined,
            size: 50,
        });
        const result = await this.listMovements.execute(query);
        this.loading.set(false);
        result.fold(
            (page) => this.movements.set(page.content),
            (notification) => {
                this.movements.set([]);
                this.generalError.set(
                    notification.errors[0]?.message ?? 'Não foi possível carregar o histórico.',
                );
            },
        );
    }

    onTypeChange(event: Event): void {
        this.typeFilter.set((event.target as HTMLSelectElement).value as TypeFilter);
        void this.reload();
    }

    onFromChange(event: Event): void {
        this.from.set((event.target as HTMLInputElement).value);
        void this.reload();
    }

    onToChange(event: Event): void {
        this.to.set((event.target as HTMLInputElement).value);
        void this.reload();
    }

    signed(movement: MovementView): string {
        const sign = movementSign(movement.type);
        return `${sign}${formatQuantity(movement.quantity)}`;
    }

    when(iso: string): string {
        const date = new Date(iso);
        return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('pt-BR');
    }

    origin(movement: MovementView): string {
        if (!movement.orderId) {
            return '—';
        }
        return `Pedido #${movement.orderId.slice(0, 6)}`;
    }
}
