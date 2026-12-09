import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { ProductionStatus } from '../../domain/production-status';
import { KitchenQueuePageView, KitchenTicketView } from '../common/views';
import { KitchenGateway } from '../ports/kitchen.gateway';
import { ListProductionQueueQuery } from '../list-queue/list-queue.query';
import { ListProductionQueueUseCase } from '../list-queue/list-queue.use-case';
import { StartPreparationCommand } from '../start-preparation/start-preparation.command';
import { StartPreparationUseCase } from '../start-preparation/start-preparation.use-case';
import { MarkReadyCommand } from '../mark-ready/mark-ready.command';
import { MarkReadyUseCase } from '../mark-ready/mark-ready.use-case';
import { CancelTicketCommand } from '../cancel-ticket/cancel-ticket.command';
import { CancelTicketUseCase } from '../cancel-ticket/cancel-ticket.use-case';

function aTicketView(overrides?: Partial<KitchenTicketView>): KitchenTicketView {
    return {
        id: 'tkt-1',
        orderId: 'ord-1',
        status: ProductionStatus.NA_FILA,
        items: [{ productId: 'p1', productName: 'Margherita', quantity: 2 }],
        openedAt: '2026-12-09T12:00:00Z',
        startedAt: null,
        readyAt: null,
        cancelledAt: null,
        ...overrides,
    };
}

const A_PAGE: KitchenQueuePageView = {
    content: [aTicketView()],
    page: 0,
    size: 100,
    totalElements: 1,
    totalPages: 1,
};

const conflict = Notification.create().add(
    NotificationError.of('kitchen.transition.invalid', 'Conflito.'),
);

class FakeKitchenGateway extends KitchenGateway {
    startResult: Result<KitchenTicketView> = Result.success(aTicketView({ status: ProductionStatus.NO_FORNO }));
    readyResult: Result<KitchenTicketView> = Result.success(aTicketView({ status: ProductionStatus.PRONTA }));
    cancelResult: Result<KitchenTicketView> = Result.success(aTicketView({ status: ProductionStatus.CANCELADA }));

    async queue(): Promise<Result<KitchenQueuePageView>> {
        return Result.success(A_PAGE);
    }
    async getByOrder(): Promise<Result<KitchenTicketView>> {
        return Result.success(aTicketView());
    }
    async start(): Promise<Result<KitchenTicketView>> {
        return this.startResult;
    }
    async ready(): Promise<Result<KitchenTicketView>> {
        return this.readyResult;
    }
    async cancel(): Promise<Result<KitchenTicketView>> {
        return this.cancelResult;
    }
}

describe('Kitchen use cases', () => {
    let fake: FakeKitchenGateway;

    beforeEach(() => {
        fake = new FakeKitchenGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: KitchenGateway, useValue: fake },
                ListProductionQueueUseCase,
                StartPreparationUseCase,
                MarkReadyUseCase,
                CancelTicketUseCase,
            ],
        });
    });

    it('ListProductionQueueUseCase devolve a página em sucesso', async () => {
        const result = await TestBed.inject(ListProductionQueueUseCase).execute(ListProductionQueueQuery.of());
        expect(result.isSuccess()).toBe(true);
        expect(result.value().content).toHaveLength(1);
    });

    it('StartPreparationUseCase delega e devolve a comanda No forno', async () => {
        const spy = vi.spyOn(fake, 'start');
        const result = await TestBed.inject(StartPreparationUseCase).execute(StartPreparationCommand.of('tkt-1'));
        expect(spy).toHaveBeenCalledWith('tkt-1');
        expect(result.value().status).toBe(ProductionStatus.NO_FORNO);
    });

    it('MarkReadyUseCase propaga falha de transição', async () => {
        fake.readyResult = Result.failure(conflict);
        const result = await TestBed.inject(MarkReadyUseCase).execute(MarkReadyCommand.of('tkt-1'));
        expect(result.isFailure()).toBe(true);
        expect(result.notification().errors[0].code).toBe('kitchen.transition.invalid');
    });

    it('CancelTicketUseCase delega e devolve a comanda Cancelada', async () => {
        const spy = vi.spyOn(fake, 'cancel');
        const result = await TestBed.inject(CancelTicketUseCase).execute(CancelTicketCommand.of('tkt-1'));
        expect(spy).toHaveBeenCalledWith('tkt-1');
        expect(result.value().status).toBe(ProductionStatus.CANCELADA);
    });
});
