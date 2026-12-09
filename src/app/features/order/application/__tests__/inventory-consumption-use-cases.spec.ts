import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { ConsumptionView } from '../common/views';
import { InventoryConsumptionGateway } from '../ports/inventory-consumption.gateway';
import { ConsumeStockCommand } from '../consume-stock/consume-stock.command';
import { ConsumeStockUseCase } from '../consume-stock/consume-stock.use-case';
import { GetConsumptionQuery } from '../get-consumption/get-consumption.query';
import { GetConsumptionUseCase } from '../get-consumption/get-consumption.use-case';

const aConsumption = (orderId: string): ConsumptionView => ({
    id: 'con-1',
    orderId,
    consumedAt: '2026-12-09T12:00:00Z',
    lines: [
        { productId: 'prod-1', stockItemId: 'si-1', quantity: 200, ignored: false },
        { productId: 'prod-2', stockItemId: null, quantity: null, ignored: true },
    ],
});

class FakeInventoryConsumptionGateway extends InventoryConsumptionGateway {
    registerResult: Result<ConsumptionView> = Result.success(aConsumption('ord-1'));
    byOrderResult: Result<ConsumptionView | null> = Result.success(aConsumption('ord-1'));

    async registerConsumption(): Promise<Result<ConsumptionView>> {
        return this.registerResult;
    }

    async getByOrder(): Promise<Result<ConsumptionView | null>> {
        return this.byOrderResult;
    }
}

describe('Casos de uso de baixa de estoque por pedido (ACL do order)', () => {
    let fake: FakeInventoryConsumptionGateway;

    beforeEach(() => {
        fake = new FakeInventoryConsumptionGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: InventoryConsumptionGateway, useValue: fake },
                ConsumeStockUseCase,
                GetConsumptionUseCase,
            ],
        });
    });

    it('ConsumeStock delega ao gateway com o id do pedido (sucesso)', async () => {
        const spy = vi.spyOn(fake, 'registerConsumption');
        const result = await TestBed.inject(ConsumeStockUseCase).execute(ConsumeStockCommand.of('ord-1'));
        expect(spy).toHaveBeenCalledWith('ord-1');
        expect(result.isSuccess()).toBe(true);
        expect(result.value().orderId).toBe('ord-1');
        expect(result.value().lines).toHaveLength(2);
    });

    it('ConsumeStock propaga a recusa de baixa já existente (409)', async () => {
        fake.registerResult = Result.failure(
            Notification.create().add(
                NotificationError.of('inventory.consumption.already_exists', 'Este pedido já teve baixa de estoque.'),
            ),
        );
        const result = await TestBed.inject(ConsumeStockUseCase).execute(ConsumeStockCommand.of('ord-1'));
        expect(result.isFailure()).toBe(true);
        expect(result.notification().errors[0].code).toBe('inventory.consumption.already_exists');
    });

    it('GetConsumption devolve o consumo do pedido quando existe', async () => {
        const spy = vi.spyOn(fake, 'getByOrder');
        const result = await TestBed.inject(GetConsumptionUseCase).execute(GetConsumptionQuery.of('ord-1'));
        expect(spy).toHaveBeenCalledWith('ord-1');
        expect(result.isSuccess()).toBe(true);
        expect(result.value()?.orderId).toBe('ord-1');
    });

    it('GetConsumption devolve null quando o pedido ainda não teve baixa', async () => {
        fake.byOrderResult = Result.success(null);
        const result = await TestBed.inject(GetConsumptionUseCase).execute(GetConsumptionQuery.of('ord-1'));
        expect(result.isSuccess()).toBe(true);
        expect(result.value()).toBeNull();
    });
});
