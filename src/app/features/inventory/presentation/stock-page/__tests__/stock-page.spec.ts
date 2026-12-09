import { screen, fireEvent, waitFor } from '@testing-library/angular';
import { http, HttpResponse } from 'msw';
import {
    mswServer,
    listStockItemsOk,
    lowStockOk,
    registerMovementOk,
    registerMovementInsufficient,
} from '@testing/msw';
import { aStockItemBody, aStockItemPage } from '@testing/builders/inventory.builder';
import { INVENTORY_BASE as BASE, renderInventoryComponent } from '@testing/render/inventory.render';
import { StockPage } from '../stock-page';

describe('StockPage (tabela + alerta, MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('mostra a tabela com insumo, saldo e situação', async () => {
        mswServer.use(
            listStockItemsOk(BASE, [{ id: 'stk-1', name: 'Muçarela', currentQuantity: 10, minimumQuantity: 5 }]),
            lowStockOk(BASE, []),
        );
        await renderInventoryComponent(StockPage);
        expect(await screen.findByText('Muçarela')).toBeTruthy();
        expect(screen.getByText('10 kg')).toBeTruthy();
        expect(screen.getByText('OK', { selector: '.stock__badge' })).toBeTruthy();
    });

    it('exibe o banner de baixo com os nomes a repor', async () => {
        mswServer.use(
            listStockItemsOk(BASE, [{ id: 'stk-1', name: 'Muçarela', currentQuantity: 2, minimumQuantity: 5 }]),
            lowStockOk(BASE, [{ id: 'stk-1', name: 'Muçarela', currentQuantity: 2, minimumQuantity: 5 }]),
        );
        await renderInventoryComponent(StockPage);
        expect(await screen.findByText(/insumo abaixo do mínimo/)).toBeTruthy();
        // A situação crítica aparece como "Repor já".
        expect(screen.getByText('Repor já', { selector: '.stock__badge' })).toBeTruthy();
    });

    it('registra uma entrada e fecha o formulário', async () => {
        mswServer.use(
            listStockItemsOk(BASE, [{ id: 'stk-1', name: 'Muçarela', currentQuantity: 10, minimumQuantity: 5 }]),
            lowStockOk(BASE, []),
            registerMovementOk(BASE, 'stk-1'),
        );
        await renderInventoryComponent(StockPage);
        fireEvent.click(await screen.findByRole('button', { name: '+ Entrada' }));
        expect(await screen.findByText('Movimentar · Muçarela')).toBeTruthy();
        fireEvent.input(screen.getByRole('spinbutton'), { target: { value: '5' } });
        fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
        await waitFor(() => expect(screen.queryByText('Movimentar · Muçarela')).toBeNull());
    });

    it('saída insuficiente mantém o formulário e mostra a mensagem', async () => {
        mswServer.use(
            listStockItemsOk(BASE, [{ id: 'stk-1', name: 'Muçarela', currentQuantity: 2, minimumQuantity: 5 }]),
            lowStockOk(BASE, []),
            registerMovementInsufficient(BASE, 'stk-1'),
        );
        await renderInventoryComponent(StockPage);
        fireEvent.click(await screen.findByRole('button', { name: '+ Entrada' }));
        fireEvent.input(await screen.findByRole('spinbutton'), { target: { value: '99' } });
        fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
        expect(await screen.findByText('Saldo insuficiente para esta saída.')).toBeTruthy();
        expect(screen.getByText('Movimentar · Muçarela')).toBeTruthy();
    });

    it('filtra por nome recarregando a lista', async () => {
        mswServer.use(
            http.get(`${BASE}/stock-items`, ({ request }) => {
                const name = new URL(request.url).searchParams.get('name');
                const all = [
                    aStockItemBody({ id: 'stk-1', name: 'Muçarela' }),
                    aStockItemBody({ id: 'stk-2', name: 'Farinha' }),
                ];
                const content = name ? all.filter((i) => i.name.toLowerCase().includes(name.toLowerCase())) : all;
                return HttpResponse.json(aStockItemPage(content), { status: 200 });
            }),
            lowStockOk(BASE, []),
        );
        await renderInventoryComponent(StockPage);
        expect(await screen.findByText('Muçarela')).toBeTruthy();
        expect(screen.getByText('Farinha')).toBeTruthy();

        fireEvent.input(screen.getByPlaceholderText('ex.: muçarela'), { target: { value: 'farinha' } });
        fireEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
        await waitFor(() => {
            expect(screen.queryByText('Muçarela')).toBeNull();
            expect(screen.getByText('Farinha')).toBeTruthy();
        });
    });
});
