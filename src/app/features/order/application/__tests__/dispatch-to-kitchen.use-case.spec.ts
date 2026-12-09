import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { KitchenDispatchGateway } from '../ports/kitchen-dispatch.gateway';
import { DispatchToKitchenCommand } from '../dispatch-to-kitchen/dispatch-to-kitchen.command';
import { DispatchToKitchenUseCase } from '../dispatch-to-kitchen/dispatch-to-kitchen.use-case';

class FakeKitchenDispatchGateway extends KitchenDispatchGateway {
    result: Result<void> = Result.successVoid();
    async open(): Promise<Result<void>> {
        return this.result;
    }
}

describe('DispatchToKitchenUseCase', () => {
    let fake: FakeKitchenDispatchGateway;

    beforeEach(() => {
        fake = new FakeKitchenDispatchGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: KitchenDispatchGateway, useValue: fake },
                DispatchToKitchenUseCase,
            ],
        });
    });

    it('delega ao gateway com o id do pedido (sucesso)', async () => {
        const spy = vi.spyOn(fake, 'open');
        const result = await TestBed.inject(DispatchToKitchenUseCase).execute(DispatchToKitchenCommand.of('ord-1'));
        expect(spy).toHaveBeenCalledWith('ord-1');
        expect(result.isSuccess()).toBe(true);
    });

    it('propaga a recusa de comanda duplicada', async () => {
        fake.result = Result.failure(
            Notification.create().add(
                NotificationError.of('kitchen.ticket.duplicate', 'Este pedido já está na cozinha.'),
            ),
        );
        const result = await TestBed.inject(DispatchToKitchenUseCase).execute(DispatchToKitchenCommand.of('ord-1'));
        expect(result.isFailure()).toBe(true);
        expect(result.notification().errors[0].code).toBe('kitchen.ticket.duplicate');
    });
});
