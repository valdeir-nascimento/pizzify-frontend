import { TestBed } from '@angular/core/testing';
import { screen, fireEvent, waitFor } from '@testing-library/angular';
import { CartStore } from '@core/cart/cart-store';
import { mswServer, categoriesPage, productsPage } from '@testing/msw';
import { PRODUCT_BASE as BASE, renderProductComponent } from '@testing/render/product.render';
import { MenuPage } from '../menu-page';

describe('MenuPage (vitrine, MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());
    beforeEach(() => localStorage.clear());

    it('agrupa produtos disponíveis por categoria, com preço R$', async () => {
        mswServer.use(
            categoriesPage(BASE, [
                { id: 'cat-1', name: 'Pizzas' },
                { id: 'cat-2', name: 'Bebidas' },
            ]),
            // Backend já filtra availability=AVAILABLE; a vitrine só recebe disponíveis.
            productsPage(BASE, [
                { id: 'p1', name: 'Margherita', categoryId: 'cat-1', price: 39.9, availability: 'AVAILABLE' },
            ]),
        );
        await renderProductComponent(MenuPage);

        expect(await screen.findByText('Margherita')).toBeTruthy();
        // "Pizzas" aparece como chip e como título de seção; o título é o heading.
        expect(screen.getByRole('heading', { name: 'Pizzas' })).toBeTruthy();
        // Categoria sem itens disponíveis não aparece (nem chip, nem seção).
        expect(screen.queryByText('Bebidas')).toBeNull();
        expect(screen.getByText(/R\$/)).toBeTruthy();
    });

    it('mostra cardápio vazio sem erro', async () => {
        mswServer.use(categoriesPage(BASE, []), productsPage(BASE, []));
        await renderProductComponent(MenuPage);
        expect(await screen.findByText('Nenhum item disponível no momento.')).toBeTruthy();
    });

    it('adiciona um produto disponível ao carrinho', async () => {
        mswServer.use(
            categoriesPage(BASE, [{ id: 'cat-1', name: 'Pizzas' }]),
            productsPage(BASE, [
                { id: 'p1', name: 'Margherita', categoryId: 'cat-1', price: 39.9, availability: 'AVAILABLE' },
            ]),
        );
        await renderProductComponent(MenuPage);
        await screen.findByText('Margherita');
        fireEvent.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }));
        await waitFor(() => expect(screen.getByText('Margherita adicionado ao carrinho.')).toBeTruthy());
        expect(TestBed.inject(CartStore).count()).toBe(1);
    });
});
