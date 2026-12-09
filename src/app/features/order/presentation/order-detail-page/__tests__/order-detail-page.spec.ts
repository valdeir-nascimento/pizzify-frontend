import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    getOrderOk,
    advanceOrderOk,
    advanceOrderConflict,
    cancelOrderOk,
} from '@testing/msw';
import { ORDER_BASE as BASE, renderOrderComponent } from '@testing/render/order.render';
import { OrderDetailPage } from '../order-detail-page';

function seedStaff(): void {
    localStorage.setItem(
        'pizzify.session',
        JSON.stringify({ token: 't', principal: { subject: 'eq@x.com', roles: ['GERENTE'], displayName: 'eq' } }),
    );
}

async function renderDetail(id = 'o1') {
    return renderOrderComponent(OrderDetailPage, { inputs: { id } });
}

describe('OrderDetailPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());
    beforeEach(() => localStorage.clear());

    it('exibe os dados do pedido', async () => {
        mswServer.use(getOrderOk(BASE, 'o1', { customerName: 'Maria Souza', status: 'RECEIVED' }));
        await renderDetail();
        expect(await screen.findByText('Maria Souza')).toBeTruthy();
        expect(screen.getByText(/Total:/)).toBeTruthy();
    });

    it('equipe avança o pedido e o status muda', async () => {
        seedStaff();
        mswServer.use(
            getOrderOk(BASE, 'o1', { status: 'RECEIVED', deliveryType: 'DELIVERY' }),
            advanceOrderOk(BASE, 'o1', { status: 'PREPARING', deliveryType: 'DELIVERY' }),
        );
        await renderDetail();
        fireEvent.click(await screen.findByRole('button', { name: 'Avançar' }));
        await waitFor(() => expect(screen.getByText('Em preparo')).toBeTruthy());
    });

    it('equipe cancela um pedido elegível', async () => {
        seedStaff();
        mswServer.use(
            getOrderOk(BASE, 'o1', { status: 'RECEIVED' }),
            cancelOrderOk(BASE, 'o1'),
        );
        await renderDetail();
        fireEvent.click(await screen.findByRole('button', { name: 'Cancelar pedido' }));
        await waitFor(() => expect(screen.getByText('Cancelado')).toBeTruthy());
    });

    it('pedido terminal não oferece ações', async () => {
        seedStaff();
        mswServer.use(getOrderOk(BASE, 'o1', { status: 'DELIVERED' }));
        await renderDetail();
        await screen.findByText('Entregue');
        expect(screen.queryByRole('button', { name: 'Avançar' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Cancelar pedido' })).toBeNull();
    });

    it('conflito concorrente avisa e recarrega', async () => {
        seedStaff();
        mswServer.use(
            getOrderOk(BASE, 'o1', { status: 'RECEIVED' }),
            advanceOrderConflict(BASE, 'o1', 'concurrent_modification'),
        );
        await renderDetail();
        fireEvent.click(await screen.findByRole('button', { name: 'Avançar' }));
        await waitFor(() =>
            expect(screen.getByText('O pedido mudou; recarregamos o estado atual.')).toBeTruthy(),
        );
    });
});
