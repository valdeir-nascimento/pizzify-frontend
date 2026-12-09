import { screen } from '@testing-library/angular';
import { mswServer, ordersPage } from '@testing/msw';
import { ORDER_BASE as BASE, renderOrderComponent } from '@testing/render/order.render';
import { MyOrdersPage } from '../my-orders-page';

function seedLinkedClient(): void {
    localStorage.setItem(
        'pizzify.session',
        JSON.stringify({ token: 't', principal: { subject: 'cli@x.com', roles: ['CLIENTE'], displayName: 'cli' } }),
    );
    localStorage.setItem('pizzify.customer-link', JSON.stringify({ 'cli@x.com': 'cus-1' }));
}

describe('MyOrdersPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());
    beforeEach(() => localStorage.clear());

    it('sem vínculo orienta a completar o cadastro', async () => {
        await renderOrderComponent(MyOrdersPage);
        expect(
            await screen.findByText('Complete seu cadastro em "Minha conta" para ver seus pedidos.'),
        ).toBeTruthy();
    });

    it('lista os pedidos do cliente com status', async () => {
        seedLinkedClient();
        mswServer.use(ordersPage(BASE, [{ id: 'o1', customerId: 'cus-1', status: 'PREPARING' }]));
        await renderOrderComponent(MyOrdersPage);
        expect(await screen.findByText('Em preparo')).toBeTruthy();
        expect(screen.getByText(/79,80/)).toBeTruthy();
    });

    it('cliente sem pedidos vê estado vazio', async () => {
        seedLinkedClient();
        mswServer.use(ordersPage(BASE, []));
        await renderOrderComponent(MyOrdersPage);
        expect(await screen.findByText('Você ainda não tem pedidos.')).toBeTruthy();
    });
});
