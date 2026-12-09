import { convertToParamMap, ActivatedRoute } from '@angular/router';
import { screen, fireEvent, waitFor } from '@testing-library/angular';
import { http, HttpResponse } from 'msw';
import { mswServer, listMovementsOk } from '@testing/msw';
import { aMovementBody, aMovementPage } from '@testing/builders/inventory.builder';
import { INVENTORY_BASE as BASE, renderInventoryComponent } from '@testing/render/inventory.render';
import { MovementsPage } from '../movements-page';

function routeFor(id: string) {
    return { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id }) } } };
}

describe('MovementsPage (histórico, MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('lista movimentações com tipo e sinal', async () => {
        mswServer.use(
            listMovementsOk(BASE, 'stk-1', [
                { id: 'm1', type: 'ENTRY', quantity: 5 },
                { id: 'm2', type: 'ISSUE', quantity: 3, orderId: 'ord-9', productId: 'prod-9' },
            ]),
        );
        await renderInventoryComponent(MovementsPage, { providers: [routeFor('stk-1')] });
        // A quantidade com sinal só existe nas linhas da tabela (não nas opções do filtro),
        // então aguardar por ela garante que os dados já carregaram.
        expect(await screen.findByText('+5')).toBeTruthy();
        expect(screen.getByText('-3')).toBeTruthy();
        // O rótulo do tipo aparece na célula da tabela (e também como opção do filtro).
        expect(screen.getByRole('cell', { name: 'Entrada' })).toBeTruthy();
        expect(screen.getByRole('cell', { name: 'Saída' })).toBeTruthy();
        // Origem de pedido fica evidente.
        expect(screen.getByText('Pedido #ord-9')).toBeTruthy();
    });

    it('filtra por tipo recarregando', async () => {
        mswServer.use(
            http.get(`${BASE}/stock-items/stk-1/movements`, ({ request }) => {
                const type = new URL(request.url).searchParams.get('type');
                const all = [aMovementBody({ id: 'm1', type: 'ENTRY' }), aMovementBody({ id: 'm2', type: 'LOSS', quantity: 1 })];
                const content = type ? all.filter((m) => m.type === type) : all;
                return HttpResponse.json(aMovementPage(content), { status: 200 });
            }),
        );
        await renderInventoryComponent(MovementsPage, { providers: [routeFor('stk-1')] });
        // Células da tabela (o filtro também traz "Entrada"/"Perda" como opções).
        expect(await screen.findByRole('cell', { name: 'Entrada' })).toBeTruthy();
        expect(screen.getByRole('cell', { name: 'Perda' })).toBeTruthy();

        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'PERDA' } });
        await waitFor(() => {
            expect(screen.queryByRole('cell', { name: 'Entrada' })).toBeNull();
            expect(screen.getByRole('cell', { name: 'Perda' })).toBeTruthy();
        });
    });

    it('estado vazio quando não há movimentações', async () => {
        mswServer.use(listMovementsOk(BASE, 'stk-1', []));
        await renderInventoryComponent(MovementsPage, { providers: [routeFor('stk-1')] });
        expect(await screen.findByText('Nenhuma movimentação no período.')).toBeTruthy();
    });
});
