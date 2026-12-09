import { TestBed } from '@angular/core/testing';
import { OrdersGateway } from '../ports/orders.gateway';
import { AdvanceOrderCommand } from '../advance-order/advance-order.command';
import { AdvanceOrderUseCase } from '../advance-order/advance-order.use-case';
import { CancelOrderCommand } from '../cancel-order/cancel-order.command';
import { CancelOrderUseCase } from '../cancel-order/cancel-order.use-case';
import { FakeOrdersGateway } from './order-use-cases.spec';

describe('Use cases de transição', () => {
    let fake: FakeOrdersGateway;

    beforeEach(() => {
        fake = new FakeOrdersGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: OrdersGateway, useValue: fake },
                AdvanceOrderUseCase,
                CancelOrderUseCase,
            ],
        });
    });

    it('AdvanceOrder delega ao gateway', async () => {
        const spy = vi.spyOn(fake, 'advance');
        const result = await TestBed.inject(AdvanceOrderUseCase).execute(AdvanceOrderCommand.of('ord-1'));
        expect(result.isSuccess()).toBe(true);
        expect(spy).toHaveBeenCalledWith('ord-1');
    });

    it('CancelOrder delega ao gateway', async () => {
        const spy = vi.spyOn(fake, 'cancel');
        const result = await TestBed.inject(CancelOrderUseCase).execute(CancelOrderCommand.of('ord-2'));
        expect(result.isSuccess()).toBe(true);
        expect(spy).toHaveBeenCalledWith('ord-2');
    });
});
