import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    inventoryProductsLookupOk,
    listStockItemsOk,
    getRecipeNotFound,
    defineRecipeOk,
} from '@testing/msw';
import { INVENTORY_BASE as BASE, renderInventoryComponent } from '@testing/render/inventory.render';
import { RecipePage } from '../recipe-page';

describe('RecipePage (ficha técnica, MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    function baseHandlers() {
        mswServer.use(
            inventoryProductsLookupOk(BASE, [{ id: 'prod-1', name: 'Margherita' }]),
            listStockItemsOk(BASE, [{ id: 'stk-1', name: 'Muçarela' }]),
        );
    }

    it('produto sem ficha indica "sem ficha definida"', async () => {
        baseHandlers();
        mswServer.use(getRecipeNotFound(BASE, 'prod-1'));
        await renderInventoryComponent(RecipePage);
        // Aguarda os produtos carregarem (a opção só existe após o fetch assíncrono).
        await screen.findByRole('option', { name: 'Margherita' });
        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'prod-1' } });
        expect(await screen.findByText('Este produto ainda não tem ficha definida.')).toBeTruthy();
    });

    it('adiciona linha e salva a ficha', async () => {
        baseHandlers();
        mswServer.use(getRecipeNotFound(BASE, 'prod-1'), defineRecipeOk(BASE, 'prod-1'));
        await renderInventoryComponent(RecipePage);
        await screen.findByRole('option', { name: 'Margherita' });
        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'prod-1' } });
        fireEvent.click(await screen.findByRole('button', { name: '+ Adicionar insumo' }));
        // Seleciona o insumo na nova linha (último combobox da tela) e a quantidade.
        const combos = screen.getAllByRole('combobox');
        fireEvent.change(combos[combos.length - 1], { target: { value: 'stk-1' } });
        fireEvent.input(screen.getByRole('spinbutton'), { target: { value: '0.2' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar ficha' }));
        expect(await screen.findByText('Ficha técnica salva.')).toBeTruthy();
    });

    it('recusa quantidade zero na linha (validação local)', async () => {
        baseHandlers();
        mswServer.use(getRecipeNotFound(BASE, 'prod-1'));
        await renderInventoryComponent(RecipePage);
        await screen.findByRole('option', { name: 'Margherita' });
        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'prod-1' } });
        fireEvent.click(await screen.findByRole('button', { name: '+ Adicionar insumo' }));
        const combos = screen.getAllByRole('combobox');
        fireEvent.change(combos[combos.length - 1], { target: { value: 'stk-1' } });
        fireEvent.input(screen.getByRole('spinbutton'), { target: { value: '0' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar ficha' }));
        await waitFor(() => expect(screen.getByText(/Quantidade deve ser maior que zero|Linha da ficha/)).toBeTruthy());
    });
});
