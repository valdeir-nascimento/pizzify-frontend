import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { MovementType } from '../../domain/movement-type';
import { StockItemStatus } from '../../domain/stock-item-status';
import { UnitOfMeasure } from '../../domain/unit-of-measure';
import {
    LowStockView,
    MovementPageView,
    MovementView,
    RecipeView,
    StockItemPageView,
    StockItemView,
} from '../common/views';
import { InventoryGateway } from '../ports/inventory.gateway';
import { CreateStockItemCommand } from '../create-stock-item/create-stock-item.command';
import { CreateStockItemUseCase } from '../create-stock-item/create-stock-item.use-case';
import { SetStockItemStatusCommand } from '../set-stock-item-status/set-stock-item-status.command';
import { SetStockItemStatusUseCase } from '../set-stock-item-status/set-stock-item-status.use-case';
import { RegisterMovementCommand } from '../register-movement/register-movement.command';
import { RegisterMovementUseCase } from '../register-movement/register-movement.use-case';
import { AdjustStockCommand } from '../adjust-stock/adjust-stock.command';
import { AdjustStockUseCase } from '../adjust-stock/adjust-stock.use-case';
import { ListLowStockUseCase } from '../list-low-stock/list-low-stock.use-case';
import { DefineRecipeCommand } from '../define-recipe/define-recipe.command';
import { DefineRecipeUseCase } from '../define-recipe/define-recipe.use-case';

function anItem(overrides?: Partial<StockItemView>): StockItemView {
    return {
        id: 'stk-1',
        name: 'Muçarela',
        unit: UnitOfMeasure.QUILOGRAMA,
        currentQuantity: 10,
        minimumQuantity: 5,
        belowMinimum: false,
        status: StockItemStatus.ATIVO,
        createdAt: '2026-12-09T12:00:00Z',
        updatedAt: '2026-12-09T12:00:00Z',
        ...overrides,
    };
}

const insufficient = Notification.create().add(
    NotificationError.of('inventory.stock.insufficient', 'Saldo insuficiente para esta saída.'),
);

class FakeInventoryGateway extends InventoryGateway {
    createResult: Result<StockItemView> = Result.success(anItem({ currentQuantity: 0 }));
    movementResult: Result<MovementView> = Result.success({
        id: 'm1',
        stockItemId: 'stk-1',
        type: MovementType.ENTRADA,
        quantity: 5,
        reason: null,
        orderId: null,
        productId: null,
        occurredAt: '2026-12-09T12:30:00Z',
    });
    lowResult: Result<readonly LowStockView[]> = Result.success([]);
    recipeResult: Result<RecipeView> = Result.success({ id: 'r1', productId: 'p1', items: [] });

    async listStockItems(): Promise<Result<StockItemPageView>> {
        return Result.success({ content: [anItem()], page: 0, size: 100, totalElements: 1, totalPages: 1 });
    }
    async getStockItem(): Promise<Result<StockItemView>> {
        return Result.success(anItem());
    }
    async createStockItem(): Promise<Result<StockItemView>> {
        return this.createResult;
    }
    async updateStockItem(): Promise<Result<StockItemView>> {
        return Result.success(anItem());
    }
    async setStatus(): Promise<Result<StockItemView>> {
        return Result.success(anItem({ status: StockItemStatus.INATIVO }));
    }
    async listLowStock(): Promise<Result<readonly LowStockView[]>> {
        return this.lowResult;
    }
    async registerMovement(): Promise<Result<MovementView>> {
        return this.movementResult;
    }
    async adjustStock(): Promise<Result<MovementView>> {
        return this.movementResult;
    }
    async listMovements(): Promise<Result<MovementPageView>> {
        return Result.success({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 });
    }
    async defineRecipe(): Promise<Result<RecipeView>> {
        return this.recipeResult;
    }
    async getRecipe(): Promise<Result<RecipeView | null>> {
        return Result.success(null);
    }
}

describe('Inventory use cases', () => {
    let fake: FakeInventoryGateway;

    beforeEach(() => {
        fake = new FakeInventoryGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: InventoryGateway, useValue: fake },
                CreateStockItemUseCase,
                SetStockItemStatusUseCase,
                RegisterMovementUseCase,
                AdjustStockUseCase,
                ListLowStockUseCase,
                DefineRecipeUseCase,
            ],
        });
    });

    it('cria insumo com dados validados (mínimo ≥ 0)', async () => {
        const spy = vi.spyOn(fake, 'createStockItem');
        const result = await TestBed.inject(CreateStockItemUseCase).execute(
            CreateStockItemCommand.of({ name: '  Farinha  ', unit: UnitOfMeasure.QUILOGRAMA, minimumQuantity: '10' }),
        );
        expect(result.isSuccess()).toBe(true);
        expect(spy).toHaveBeenCalledWith({ name: 'Farinha', unit: UnitOfMeasure.QUILOGRAMA, minimumQuantity: 10 });
    });

    it('recusa criar insumo sem nome (validação local)', async () => {
        const result = await TestBed.inject(CreateStockItemUseCase).execute(
            CreateStockItemCommand.of({ name: '   ', unit: UnitOfMeasure.GRAMA, minimumQuantity: 0 }),
        );
        expect(result.isFailure()).toBe(true);
        expect(result.notification().errors[0].field).toBe('name');
    });

    it('ativar/inativar delega para o alvo correto', async () => {
        const spy = vi.spyOn(fake, 'setStatus');
        await TestBed.inject(SetStockItemStatusUseCase).execute(
            SetStockItemStatusCommand.of('stk-1', StockItemStatus.INATIVO),
        );
        expect(spy).toHaveBeenCalledWith('stk-1', StockItemStatus.INATIVO);
    });

    it('registra movimentação com quantidade > 0', async () => {
        const spy = vi.spyOn(fake, 'registerMovement');
        const result = await TestBed.inject(RegisterMovementUseCase).execute(
            RegisterMovementCommand.of({ id: 'stk-1', type: MovementType.SAIDA, quantity: '2,5', reason: 'teste' }),
        );
        expect(result.isSuccess()).toBe(true);
        expect(spy).toHaveBeenCalledWith('stk-1', { type: MovementType.SAIDA, quantity: 2.5, reason: 'teste' });
    });

    it('recusa movimentação com quantidade ≤ 0 (domínio, sem chamar o gateway)', async () => {
        const spy = vi.spyOn(fake, 'registerMovement');
        const result = await TestBed.inject(RegisterMovementUseCase).execute(
            RegisterMovementCommand.of({ id: 'stk-1', type: MovementType.SAIDA, quantity: 0 }),
        );
        expect(result.isFailure()).toBe(true);
        expect(spy).not.toHaveBeenCalled();
    });

    it('propaga saldo insuficiente do backend na saída', async () => {
        fake.movementResult = Result.failure(insufficient);
        const result = await TestBed.inject(RegisterMovementUseCase).execute(
            RegisterMovementCommand.of({ id: 'stk-1', type: MovementType.SAIDA, quantity: 99 }),
        );
        expect(result.isFailure()).toBe(true);
        expect(result.notification().errors[0].code).toBe('inventory.stock.insufficient');
    });

    it('ajuste aceita quantidade apurada zero', async () => {
        const spy = vi.spyOn(fake, 'adjustStock');
        const result = await TestBed.inject(AdjustStockUseCase).execute(
            AdjustStockCommand.of({ id: 'stk-1', countedQuantity: 0 }),
        );
        expect(result.isSuccess()).toBe(true);
        expect(spy).toHaveBeenCalledWith('stk-1', { countedQuantity: 0, reason: null });
    });

    it('ficha recusa insumo repetido sem chamar o gateway', async () => {
        const spy = vi.spyOn(fake, 'defineRecipe');
        const result = await TestBed.inject(DefineRecipeUseCase).execute(
            DefineRecipeCommand.of({
                productId: 'p1',
                items: [
                    { stockItemId: 'stk-1', quantityPerUnit: '0.2' },
                    { stockItemId: 'stk-1', quantityPerUnit: '0.1' },
                ],
            }),
        );
        expect(result.isFailure()).toBe(true);
        expect(spy).not.toHaveBeenCalled();
    });

    it('ficha válida é enviada com quantidades numéricas', async () => {
        const spy = vi.spyOn(fake, 'defineRecipe');
        await TestBed.inject(DefineRecipeUseCase).execute(
            DefineRecipeCommand.of({ productId: 'p1', items: [{ stockItemId: 'stk-1', quantityPerUnit: '0,2' }] }),
        );
        expect(spy).toHaveBeenCalledWith('p1', [{ stockItemId: 'stk-1', quantityPerUnit: 0.2 }]);
    });

    it('low-stock devolve a lista', async () => {
        fake.lowResult = Result.success([
            { id: 's', name: 'Molho', unit: UnitOfMeasure.LITRO, currentQuantity: 0, minimumQuantity: 6, missingToMinimum: 6, rupture: true },
        ]);
        const result = await TestBed.inject(ListLowStockUseCase).execute();
        expect(result.value()).toHaveLength(1);
    });
});
