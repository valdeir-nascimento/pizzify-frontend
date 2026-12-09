import { screen, fireEvent, waitFor } from '@testing-library/angular';
import { http, HttpResponse } from 'msw';
import {
    mswServer,
    kitchenQueueOk,
    startTicketOk,
    readyTicketOk,
    cancelTicketOk,
    ticketActionConflict,
} from '@testing/msw';
import { aKitchenPage, aKitchenTicketBody } from '@testing/builders/kitchen-ticket.builder';
import { KITCHEN_BASE as BASE, renderKitchenComponent } from '@testing/render/kitchen.render';
import { KitchenPage } from '../kitchen-page';

describe('KitchenPage (grid de cards, MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('mostra os cards com itens e estado', async () => {
        mswServer.use(
            kitchenQueueOk(BASE, [
                { id: 'tkt-1', status: 'QUEUED', items: [{ productId: 'p1', productName: 'Margherita', quantity: 2 }] },
            ]),
        );
        await renderKitchenComponent(KitchenPage);
        expect(await screen.findByText('2× Margherita')).toBeTruthy();
        expect(screen.getByText('Na fila', { selector: '.ticket__badge' })).toBeTruthy();
        expect(screen.getByText('#tkt-1')).toBeTruthy();
    });

    it('estado vazio quando não há comandas', async () => {
        mswServer.use(kitchenQueueOk(BASE, []));
        await renderKitchenComponent(KitchenPage);
        expect(await screen.findByText('Nenhuma comanda por aqui.')).toBeTruthy();
    });

    it('começa o preparo: Na fila → No forno', async () => {
        mswServer.use(
            kitchenQueueOk(BASE, [{ id: 'tkt-1', status: 'QUEUED' }]),
            startTicketOk(BASE, 'tkt-1'),
        );
        await renderKitchenComponent(KitchenPage);
        fireEvent.click(await screen.findByRole('button', { name: /Começar preparo/ }));
        await waitFor(() => expect(screen.getByRole('button', { name: /Marcar como pronto/ })).toBeTruthy());
        expect(screen.getByText('No forno', { selector: '.ticket__badge' })).toBeTruthy();
    });

    it('marca como pronto: No forno → Pronta', async () => {
        mswServer.use(
            kitchenQueueOk(BASE, [{ id: 'tkt-1', status: 'IN_PROGRESS', startedAt: '2026-12-09T12:00:00Z' }]),
            readyTicketOk(BASE, 'tkt-1'),
        );
        await renderKitchenComponent(KitchenPage);
        fireEvent.click(await screen.findByRole('button', { name: /Marcar como pronto/ }));
        await waitFor(() => expect(screen.getByText('Pronta', { selector: '.ticket__badge' })).toBeTruthy());
    });

    it('conflito ao avançar: mostra mensagem e recarrega', async () => {
        mswServer.use(
            kitchenQueueOk(BASE, [{ id: 'tkt-1', status: 'QUEUED' }]),
            ticketActionConflict(BASE, 'tkt-1', 'start'),
        );
        await renderKitchenComponent(KitchenPage);
        fireEvent.click(await screen.findByRole('button', { name: /Começar preparo/ }));
        expect(await screen.findByText('Transição inválida.')).toBeTruthy();
    });

    it('filtra por estado recarregando a fila', async () => {
        // Handler ciente do parâmetro status: Todas → 2 comandas; IN_PROGRESS → 1.
        mswServer.use(
            http.get(`${BASE}/kitchen/tickets`, ({ request }) => {
                const status = new URL(request.url).searchParams.get('status');
                const all = [
                    aKitchenTicketBody({ id: 'tkt-1', status: 'QUEUED' }),
                    aKitchenTicketBody({ id: 'tkt-2', status: 'IN_PROGRESS' }),
                ];
                const content = status ? all.filter((t) => t.status === status) : all;
                return HttpResponse.json(aKitchenPage(content), { status: 200 });
            }),
        );
        await renderKitchenComponent(KitchenPage);
        expect(await screen.findByText('#tkt-1')).toBeTruthy();
        expect(screen.getByText('#tkt-2')).toBeTruthy();

        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'NO_FORNO' } });
        // Estado final estável após o recarregamento filtrado: só tkt-2.
        await waitFor(() => {
            expect(screen.queryByText('#tkt-1')).toBeNull();
            expect(screen.getByText('#tkt-2')).toBeTruthy();
        });
    });

    it('cancela uma comanda após confirmação: Na fila → Cancelada', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(true);
        mswServer.use(
            kitchenQueueOk(BASE, [{ id: 'tkt-1', status: 'QUEUED' }]),
            cancelTicketOk(BASE, 'tkt-1'),
        );
        await renderKitchenComponent(KitchenPage);
        fireEvent.click(await screen.findByRole('button', { name: /Cancelar/ }));
        await waitFor(() => expect(screen.getByText('Cancelada', { selector: '.ticket__badge' })).toBeTruthy());
    });

    it('não cancela se o usuário desistir da confirmação', async () => {
        vi.spyOn(window, 'confirm').mockReturnValue(false);
        mswServer.use(kitchenQueueOk(BASE, [{ id: 'tkt-1', status: 'QUEUED' }]));
        await renderKitchenComponent(KitchenPage);
        fireEvent.click(await screen.findByRole('button', { name: /Cancelar/ }));
        // Continua Na fila (sem chamada de cancelamento registrada).
        expect(screen.getByText('Na fila', { selector: '.ticket__badge' })).toBeTruthy();
    });
});
