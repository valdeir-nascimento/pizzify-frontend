import { screen, fireEvent, waitFor } from '@testing-library/angular';
import { mswServer, ordersPage, customersLookupOk } from '@testing/msw';
import { ORDER_BASE as BASE, renderOrderComponent } from '@testing/render/order.render';
import { OrdersPage } from '../orders-page';

describe('OrdersPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('lista pedidos com cliente, tipo, total e status', async () => {
        mswServer.use(
            customersLookupOk(BASE, [{ id: 'cus-1', name: 'Maria Souza' }]),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'RECEIVED' }]),
        );
        await renderOrderComponent(OrdersPage);
        const meta = await screen.findByText(/79,80/);
        expect(meta.textContent).toContain('Entrega');
        expect(meta.textContent).toContain('Recebido');
    });

    it('estado vazio quando não há pedidos', async () => {
        mswServer.use(customersLookupOk(BASE, []), ordersPage(BASE, []));
        await renderOrderComponent(OrdersPage);
        expect(await screen.findByText('Nenhum pedido encontrado.')).toBeTruthy();
    });

    it('filtra por status recarregando a lista', async () => {
        mswServer.use(
            customersLookupOk(BASE, [{ id: 'cus-1', name: 'Maria Souza' }]),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza' }]),
        );
        await renderOrderComponent(OrdersPage);
        await screen.findByText(/79,80/);
        fireEvent.click(screen.getByRole('button', { name: 'Cancelado' }));
        await waitFor(() => expect(screen.getByText(/79,80/)).toBeTruthy());
    });
});
