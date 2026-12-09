import { screen } from '@testing-library/angular';
import { mswServer, categoriesPage, productsPage } from '@testing/msw';
import { PRODUCT_BASE as BASE, renderProductComponent } from '@testing/render/product.render';
import { MenuPage } from '../menu-page';

describe('MenuPage (vitrine, MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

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
        expect(screen.getByText('Pizzas')).toBeTruthy();
        // Categoria sem itens disponíveis não aparece.
        expect(screen.queryByText('Bebidas')).toBeNull();
        expect(screen.getByText(/R\$/)).toBeTruthy();
    });

    it('mostra cardápio vazio sem erro', async () => {
        mswServer.use(categoriesPage(BASE, []), productsPage(BASE, []));
        await renderProductComponent(MenuPage);
        expect(await screen.findByText('Nenhum item disponível no momento.')).toBeTruthy();
    });
});
