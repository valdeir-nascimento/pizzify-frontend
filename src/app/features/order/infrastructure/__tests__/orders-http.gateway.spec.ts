import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ConfigStore } from '@core/config/config-store';
import { DeliveryType } from '../../domain/delivery-type';
import { OrderStatus } from '../../domain/order-status';
import { OrderDraft } from '../../domain/place-order';
import { ListOrdersQuery } from '../../application/list-orders/list-orders.query';
import { OrdersHttpGateway } from '../orders-http.gateway';
import {
    mswServer,
    placeOrderOk,
    placeOrderValidation,
    ordersPage,
    getOrderOk,
    getOrderNotFound,
    advanceOrderOk,
    advanceOrderConflict,
    cancelOrderOk,
} from '@testing/msw';

const BASE = 'http://localhost:8080';

describe('OrdersHttpGateway (MSW)', () => {
    let gateway: OrdersHttpGateway;

    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(withFetch()), OrdersHttpGateway],
        });
        TestBed.inject(ConfigStore).set({
            apiBaseUrl: BASE,
            environmentName: 'test',
            requestTimeoutMs: 1000,
            featureFlags: {},
        });
        gateway = TestBed.inject(OrdersHttpGateway);
    });

    const draft = (): OrderDraft =>
        OrderDraft.of({
            customerId: 'cus-1',
            deliveryType: DeliveryType.ENTREGA,
            addressId: 'addr-1',
            items: [{ productId: 'prod-1', quantity: 2 }],
        });

    it('registra → 201 OrderView (Recebido, total em Money)', async () => {
        mswServer.use(placeOrderOk(BASE));
        const result = await gateway.place(draft());
        expect(result.isSuccess()).toBe(true);
        expect(result.value().status).toBe(OrderStatus.RECEBIDO);
        expect(result.value().total.format()).toContain('79,80');
    });

    it('registra inválido → 422 por campo', async () => {
        mswServer.use(
            placeOrderValidation(BASE, [
                { code: 'order.items.required', message: 'Adicione ao menos um item.', field: 'items' },
            ]),
        );
        const result = await gateway.place(draft());
        expect(result.notification().byField('items')[0].code).toBe('order.items.required');
    });

    it('lista → página de views', async () => {
        mswServer.use(ordersPage(BASE, [{ id: 'o1' }, { id: 'o2' }]));
        expect((await gateway.list(ListOrdersQuery.of())).value().content.length).toBe(2);
    });

    it('consulta → 200 / 404', async () => {
        mswServer.use(getOrderOk(BASE, 'o1'));
        expect((await gateway.get('o1')).isSuccess()).toBe(true);
        mswServer.resetHandlers();
        mswServer.use(getOrderNotFound(BASE, 'ox'));
        expect((await gateway.get('ox')).notification().codes()).toContain('order.not_found');
    });

    it('avança → 200; conflito terminal → 409', async () => {
        mswServer.use(advanceOrderOk(BASE, 'o1', { status: 'PREPARING' }));
        expect((await gateway.advance('o1')).value().status).toBe(OrderStatus.EM_PREPARO);
        mswServer.resetHandlers();
        mswServer.use(advanceOrderConflict(BASE, 'o1'));
        expect((await gateway.advance('o1')).notification().codes()).toContain('order.transition.invalid');
    });

    it('cancela → 200 (Cancelado)', async () => {
        mswServer.use(cancelOrderOk(BASE, 'o1'));
        expect((await gateway.cancel('o1')).value().status).toBe(OrderStatus.CANCELADO);
    });
});
