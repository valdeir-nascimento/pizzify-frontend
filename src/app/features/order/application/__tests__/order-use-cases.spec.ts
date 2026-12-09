import { TestBed } from '@angular/core/testing';
import { Result } from '@core/result';
import { DeliveryType } from '../../domain/delivery-type';
import { OrderDraft } from '../../domain/place-order';
import { OrderPageView, OrderView } from '../common/views';
import { OrdersGateway } from '../ports/orders.gateway';
import { ListOrdersQuery } from '../list-orders/list-orders.query';
import { GetOrderQuery } from '../get-order/get-order.query';
import { PlaceOrderCommand } from '../place-order/place-order.command';
import { PlaceOrderUseCase } from '../place-order/place-order.use-case';
import { ListOrdersUseCase } from '../list-orders/list-orders.use-case';
import { GetOrderUseCase } from '../get-order/get-order.use-case';
import { OrderMapper } from '../../infrastructure/order.mapper';
import { anOrderResponseBody } from '@testing/builders/order.builder';

const A_VIEW: OrderView = OrderMapper.toView(anOrderResponseBody());
const A_PAGE: OrderPageView = {
    content: [A_VIEW],
    page: 0,
    size: 20,
    totalElements: 1,
    totalPages: 1,
};

export class FakeOrdersGateway extends OrdersGateway {
    lastDraft: OrderDraft | null = null;
    lastQuery: ListOrdersQuery | null = null;

    async place(draft: OrderDraft): Promise<Result<OrderView>> {
        this.lastDraft = draft;
        return Result.success(A_VIEW);
    }
    async list(query: ListOrdersQuery): Promise<Result<OrderPageView>> {
        this.lastQuery = query;
        return Result.success(A_PAGE);
    }
    async get(): Promise<Result<OrderView>> {
        return Result.success(A_VIEW);
    }
    async advance(): Promise<Result<OrderView>> {
        return Result.success(A_VIEW);
    }
    async cancel(): Promise<Result<OrderView>> {
        return Result.success(A_VIEW);
    }
}

describe('Use cases de pedido', () => {
    let fake: FakeOrdersGateway;

    beforeEach(() => {
        fake = new FakeOrdersGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: OrdersGateway, useValue: fake },
                PlaceOrderUseCase,
                ListOrdersUseCase,
                GetOrderUseCase,
            ],
        });
    });

    it('PlaceOrder valida o rascunho antes de delegar (falha não chama o gateway)', async () => {
        const result = await TestBed.inject(PlaceOrderUseCase).execute(
            PlaceOrderCommand.of({ customerId: '', deliveryType: DeliveryType.RETIRADA, items: [] }),
        );
        expect(result.isFailure()).toBe(true);
        expect(fake.lastDraft).toBeNull();
        expect(result.notification().codes()).toContain('order.items.required');
    });

    it('PlaceOrder válido delega o rascunho ao gateway', async () => {
        const result = await TestBed.inject(PlaceOrderUseCase).execute(
            PlaceOrderCommand.of({
                customerId: 'cus-1',
                deliveryType: DeliveryType.ENTREGA,
                addressId: 'addr-1',
                items: [{ productId: 'p1', quantity: 2 }],
            }),
        );
        expect(result.isSuccess()).toBe(true);
        expect(fake.lastDraft?.customerId).toBe('cus-1');
    });

    it('ListOrders repassa os filtros', async () => {
        await TestBed.inject(ListOrdersUseCase).execute(ListOrdersQuery.of({ customerId: 'cus-9', page: 1 }));
        expect(fake.lastQuery?.customerId).toBe('cus-9');
        expect(fake.lastQuery?.page).toBe(1);
    });

    it('GetOrder devolve a view', async () => {
        const result = await TestBed.inject(GetOrderUseCase).execute(GetOrderQuery.of('ord-1'));
        expect(result.value().id).toBe('ord-1');
    });
});
