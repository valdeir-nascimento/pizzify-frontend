import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    ordersPage,
    customersLookupOk,
    advanceOrderOk,
    openTicketOk,
    openTicketDuplicate,
    registerConsumptionOk,
    registerConsumptionDuplicate,
    getConsumptionByOrderOk,
    getConsumptionByOrderNotFound,
} from '@testing/msw';
import { ORDER_BASE as BASE, renderOrderComponent } from '@testing/render/order.render';
import { OrdersPage } from '../orders-page';

describe('OrdersPage (quadro kanban, MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('mostra o pedido na coluna de status, com cliente, tipo e total', async () => {
        mswServer.use(
            customersLookupOk(BASE, [{ id: 'cus-1', name: 'Maria Souza' }]),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'RECEIVED' }]),
        );
        await renderOrderComponent(OrdersPage);
        expect(await screen.findByText(/79,80/)).toBeTruthy();
        // "Maria Souza" aparece no filtro e no card; basta confirmar que há card.
        expect(screen.getAllByText('Maria Souza').length).toBeGreaterThan(0);
        // Coluna "Recebido" é um heading; o tipo aparece na meta do card.
        expect(screen.getByRole('heading', { name: 'Recebido' })).toBeTruthy();
        expect(screen.getByText(/Entrega/)).toBeTruthy();
    });

    it('estado vazio quando não há pedidos', async () => {
        mswServer.use(customersLookupOk(BASE, []), ordersPage(BASE, []));
        await renderOrderComponent(OrdersPage);
        expect(await screen.findByText('Nenhum pedido encontrado.')).toBeTruthy();
    });

    it('avança um pedido pelo quadro', async () => {
        mswServer.use(
            customersLookupOk(BASE, []),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'RECEIVED' }]),
            advanceOrderOk(BASE, 'o1', { id: 'o1', status: 'PREPARING' }),
        );
        await renderOrderComponent(OrdersPage);
        await screen.findByText(/79,80/);
        // Recebido → ação "Preparar"; após avançar, o card vira "Em preparo" (ação "Despachar").
        fireEvent.click(screen.getByRole('button', { name: /Preparar/ }));
        await waitFor(() => expect(screen.getByRole('button', { name: /Despachar/ })).toBeTruthy());
    });

    it('envia um pedido para a cozinha e informa sucesso', async () => {
        mswServer.use(
            customersLookupOk(BASE, []),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'PREPARING' }]),
            openTicketOk(BASE, { orderId: 'o1' }),
        );
        await renderOrderComponent(OrdersPage);
        fireEvent.click(await screen.findByRole('button', { name: /Enviar para a cozinha/ }));
        expect(await screen.findByText(/enviado para a cozinha/)).toBeTruthy();
    });

    it('informa quando o pedido já tem comanda (duplicada)', async () => {
        mswServer.use(
            customersLookupOk(BASE, []),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'PREPARING' }]),
            openTicketDuplicate(BASE),
        );
        await renderOrderComponent(OrdersPage);
        fireEvent.click(await screen.findByRole('button', { name: /Enviar para a cozinha/ }));
        expect(await screen.findByText('Este pedido já está na cozinha.')).toBeTruthy();
    });

    it('dá baixa no estoque e mostra o consumo registrado', async () => {
        mswServer.use(
            customersLookupOk(BASE, []),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'PREPARING' }]),
            registerConsumptionOk(BASE, { orderId: 'o1' }),
        );
        await renderOrderComponent(OrdersPage);
        fireEvent.click(await screen.findByRole('button', { name: /Dar baixa no estoque/ }));
        expect(await screen.findByText(/Baixa de estoque registrada/)).toBeTruthy();
        // O overlay de consumo abre com o título do pedido.
        expect(await screen.findByRole('heading', { name: /Consumo do pedido/ })).toBeTruthy();
    });

    it('informa quando o pedido já teve baixa de estoque (409)', async () => {
        mswServer.use(
            customersLookupOk(BASE, []),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'PREPARING' }]),
            registerConsumptionDuplicate(BASE),
        );
        await renderOrderComponent(OrdersPage);
        fireEvent.click(await screen.findByRole('button', { name: /Dar baixa no estoque/ }));
        expect(await screen.findByText('Este pedido já teve a baixa de estoque registrada.')).toBeTruthy();
    });

    it('consulta o consumo de um pedido já baixado', async () => {
        mswServer.use(
            customersLookupOk(BASE, []),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'PREPARING' }]),
            getConsumptionByOrderOk(BASE, 'o1'),
        );
        await renderOrderComponent(OrdersPage);
        fireEvent.click(await screen.findByRole('button', { name: /Ver consumo/ }));
        expect(await screen.findByRole('heading', { name: /Consumo do pedido/ })).toBeTruthy();
    });

    it('informa quando o pedido ainda não teve baixa ao consultar o consumo', async () => {
        mswServer.use(
            customersLookupOk(BASE, []),
            ordersPage(BASE, [{ id: 'o1', customerName: 'Maria Souza', status: 'PREPARING' }]),
            getConsumptionByOrderNotFound(BASE, 'o1'),
        );
        await renderOrderComponent(OrdersPage);
        fireEvent.click(await screen.findByRole('button', { name: /Ver consumo/ }));
        expect(await screen.findByText(/ainda não teve baixa de estoque/)).toBeTruthy();
    });
});
