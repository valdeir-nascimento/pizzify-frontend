import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Result } from '@core/result';
import { PzButton } from '@shared/ui/button/pz-button';
import { StockItemView } from '../../application/common/views';
import { MovementType } from '../../domain/movement-type';
import { StockItemStatus } from '../../domain/stock-item-status';
import { UnitOfMeasure } from '../../domain/unit-of-measure';
import { situacao } from '../../domain/stock-situation';
import { ListStockItemsQuery } from '../../application/list-stock-items/list-stock-items.query';
import { ListStockItemsUseCase } from '../../application/list-stock-items/list-stock-items.use-case';
import { ListLowStockUseCase } from '../../application/list-low-stock/list-low-stock.use-case';
import { CreateStockItemCommand } from '../../application/create-stock-item/create-stock-item.command';
import { CreateStockItemUseCase } from '../../application/create-stock-item/create-stock-item.use-case';
import { UpdateStockItemCommand } from '../../application/update-stock-item/update-stock-item.command';
import { UpdateStockItemUseCase } from '../../application/update-stock-item/update-stock-item.use-case';
import { SetStockItemStatusCommand } from '../../application/set-stock-item-status/set-stock-item-status.command';
import { SetStockItemStatusUseCase } from '../../application/set-stock-item-status/set-stock-item-status.use-case';
import { RegisterMovementCommand } from '../../application/register-movement/register-movement.command';
import { RegisterMovementUseCase } from '../../application/register-movement/register-movement.use-case';
import { AdjustStockCommand } from '../../application/adjust-stock/adjust-stock.command';
import { AdjustStockUseCase } from '../../application/adjust-stock/adjust-stock.use-case';
import { LowStockView } from '../../application/common/views';
import {
    SituationTone,
    UNIT_OPTIONS,
    formatQuantity,
    situationLabel,
    situationTone,
    stockItemStatusLabel,
    unitAbbrev,
    unitLabel,
} from '../inventory-labels';

type FormMode = 'none' | 'create' | 'edit' | 'movement' | 'adjust';
type StatusFilter = StockItemStatus | 'ALL';

@Component({
    selector: 'pz-stock-page',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [PzButton, RouterLink],
    templateUrl: './stock-page.html',
    styleUrl: './stock-page.scss',
})
export class StockPage implements OnInit {
    private readonly listItems = inject(ListStockItemsUseCase);
    private readonly listLow = inject(ListLowStockUseCase);
    private readonly createItem = inject(CreateStockItemUseCase);
    private readonly updateItem = inject(UpdateStockItemUseCase);
    private readonly setStatus = inject(SetStockItemStatusUseCase);
    private readonly registerMovement = inject(RegisterMovementUseCase);
    private readonly adjustStock = inject(AdjustStockUseCase);

    readonly unitAbbrev = unitAbbrev;
    readonly unitLabel = unitLabel;
    readonly statusLabel = stockItemStatusLabel;
    readonly unitOptions = UNIT_OPTIONS;
    readonly movementTypes: readonly MovementType[] = [MovementType.ENTRADA, MovementType.SAIDA, MovementType.PERDA];

    readonly items = signal<readonly StockItemView[]>([]);
    readonly lowStock = signal<readonly LowStockView[]>([]);
    readonly loading = signal(false);
    readonly busyId = signal<string | null>(null);
    readonly generalError = signal('');

    readonly statusFilter = signal<StatusFilter>('ALL');
    readonly nameFilter = signal('');

    // Estado do painel de formulário (criar/editar/movimentar/ajustar).
    readonly mode = signal<FormMode>('none');
    readonly selected = signal<StockItemView | null>(null);
    readonly formError = signal('');

    // Campos de formulário (insumo).
    readonly fName = signal('');
    readonly fUnit = signal<UnitOfMeasure>(UnitOfMeasure.QUILOGRAMA);
    readonly fMin = signal('');
    // Campos de movimentação / ajuste.
    readonly fMovementType = signal<MovementType>(MovementType.ENTRADA);
    readonly fQty = signal('');
    readonly fReason = signal('');

    readonly isEmpty = computed(() => this.items().length === 0);
    readonly hasLow = computed(() => this.lowStock().length > 0);
    readonly lowNames = computed(() => this.lowStock().map((i) => i.name).join(' e '));

    ngOnInit(): void {
        void this.reload();
    }

    async reload(): Promise<void> {
        this.loading.set(true);
        this.generalError.set('');
        const status = this.statusFilter();
        const query = ListStockItemsQuery.of({
            status: status === 'ALL' ? undefined : status,
            name: this.nameFilter() || undefined,
            size: 100,
        });
        const [itemsResult, lowResult] = await Promise.all([
            this.listItems.execute(query),
            this.listLow.execute(),
        ]);
        this.loading.set(false);
        itemsResult.fold(
            (page) => this.items.set(page.content),
            (notification) => {
                this.items.set([]);
                this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível carregar o estoque.');
            },
        );
        lowResult.fold(
            (low) => this.lowStock.set(low),
            () => this.lowStock.set([]),
        );
    }

    onStatusChange(event: Event): void {
        this.statusFilter.set((event.target as HTMLSelectElement).value as StatusFilter);
        void this.reload();
    }

    onNameInput(event: Event): void {
        this.nameFilter.set((event.target as HTMLInputElement).value);
    }

    applyNameFilter(): void {
        void this.reload();
    }

    // ----- Situação / formatação -----

    situationLabelFor(item: StockItemView): string {
        return situationLabel(situacao(item.currentQuantity, item.minimumQuantity));
    }

    situationToneFor(item: StockItemView): SituationTone {
        return situationTone(situacao(item.currentQuantity, item.minimumQuantity));
    }

    qty(value: number): string {
        return formatQuantity(value);
    }

    // ----- Abertura dos formulários -----

    openCreate(): void {
        this.selected.set(null);
        this.fName.set('');
        this.fUnit.set(UnitOfMeasure.QUILOGRAMA);
        this.fMin.set('');
        this.formError.set('');
        this.mode.set('create');
    }

    openEdit(item: StockItemView): void {
        this.selected.set(item);
        this.fName.set(item.name);
        this.fUnit.set(item.unit);
        this.fMin.set(String(item.minimumQuantity));
        this.formError.set('');
        this.mode.set('edit');
    }

    openMovement(item: StockItemView, type: MovementType): void {
        this.selected.set(item);
        this.fMovementType.set(type);
        this.fQty.set('');
        this.fReason.set('');
        this.formError.set('');
        this.mode.set('movement');
    }

    openAdjust(item: StockItemView): void {
        this.selected.set(item);
        this.fQty.set(String(item.currentQuantity));
        this.fReason.set('');
        this.formError.set('');
        this.mode.set('adjust');
    }

    closeForm(): void {
        this.mode.set('none');
        this.selected.set(null);
        this.formError.set('');
    }

    // ----- Submissões -----

    async submitItem(): Promise<void> {
        const action =
            this.mode() === 'create'
                ? this.createItem.execute(
                      CreateStockItemCommand.of({ name: this.fName(), unit: this.fUnit(), minimumQuantity: this.fMin() }),
                  )
                : this.updateItem.execute(
                      UpdateStockItemCommand.of({
                          id: this.selected()!.id,
                          name: this.fName(),
                          unit: this.fUnit(),
                          minimumQuantity: this.fMin(),
                      }),
                  );
        await this.runForm(action);
    }

    async submitMovement(): Promise<void> {
        await this.runForm(
            this.registerMovement.execute(
                RegisterMovementCommand.of({
                    id: this.selected()!.id,
                    type: this.fMovementType(),
                    quantity: this.fQty(),
                    reason: this.fReason(),
                }),
            ),
        );
    }

    async submitAdjust(): Promise<void> {
        await this.runForm(
            this.adjustStock.execute(
                AdjustStockCommand.of({ id: this.selected()!.id, countedQuantity: this.fQty(), reason: this.fReason() }),
            ),
        );
    }

    async toggleStatus(item: StockItemView): Promise<void> {
        const target = item.status === StockItemStatus.ATIVO ? StockItemStatus.INATIVO : StockItemStatus.ATIVO;
        this.busyId.set(item.id);
        this.generalError.set('');
        const result = await this.setStatus.execute(SetStockItemStatusCommand.of(item.id, target));
        this.busyId.set(null);
        await result.fold(
            async () => {
                await this.reload();
            },
            async (notification) => {
                await this.reload();
                this.generalError.set(notification.errors[0]?.message ?? 'Não foi possível alterar o insumo.');
            },
        );
    }

    /** Executa um comando de formulário; sucesso fecha e recarrega, falha informa no formulário. */
    private async runForm(action: Promise<Result<unknown>>): Promise<void> {
        this.formError.set('');
        this.busyId.set(this.selected()?.id ?? 'new');
        const result = await action;
        this.busyId.set(null);
        await result.fold(
            async () => {
                this.closeForm();
                await this.reload();
            },
            async (notification) => {
                this.formError.set(notification.errors[0]?.message ?? 'Não foi possível concluir a operação.');
            },
        );
    }
}
