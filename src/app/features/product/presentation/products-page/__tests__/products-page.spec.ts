import { screen, fireEvent, waitFor } from '@testing-library/angular';
import { RequestHandler } from 'msw';
import {
    mswServer,
    categoriesPage,
    productsPage,
    deactivateProductOk,
    deactivateProductAlreadyUnavailable,
    reactivateProductOk,
} from '@testing/msw';
import { PRODUCT_BASE as BASE, renderProductComponent } from '@testing/render/product.render';
import { ProductsPage } from '../products-page';

function seed(extraHandlers: RequestHandler[] = []): void {
    mswServer.use(
        categoriesPage(BASE, [{ id: 'cat-1', name: 'Pizzas' }]),
        productsPage(BASE, [
            { id: 'p1', name: 'Margherita', categoryId: 'cat-1', price: 39.9, availability: 'AVAILABLE' },
        ]),
        ...extraHandlers,
    );
}

describe('ProductsPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('lista produtos com preço R$, categoria e disponibilidade', async () => {
        seed([]);
        await renderProductComponent(ProductsPage);
        expect(await screen.findByText('Margherita')).toBeTruthy();
        const meta = await screen.findByText(/39,90/);
        expect(meta.textContent).toContain('Pizzas');
        expect(meta.textContent).toContain('R$');
        expect(meta.textContent).toContain('Disponível');
    });

    it('torna o produto indisponível', async () => {
        seed([deactivateProductOk(BASE, 'p1')]);
        await renderProductComponent(ProductsPage);
        await screen.findByText('Margherita');
        fireEvent.click(screen.getByRole('button', { name: 'Tornar indisponível' }));
        await waitFor(() =>
            expect(screen.getByText('Produto marcado como indisponível.')).toBeTruthy(),
        );
    });

    it('reflete recusa de estado já atingido (409)', async () => {
        seed([deactivateProductAlreadyUnavailable(BASE, 'p1')]);
        await renderProductComponent(ProductsPage);
        await screen.findByText('Margherita');
        fireEvent.click(screen.getByRole('button', { name: 'Tornar indisponível' }));
        await waitFor(() => expect(screen.getByText('Produto já está indisponível.')).toBeTruthy());
    });

    it('reativa um produto indisponível', async () => {
        mswServer.use(
            categoriesPage(BASE, [{ id: 'cat-1', name: 'Pizzas' }]),
            productsPage(BASE, [
                { id: 'p1', name: 'Calabresa', categoryId: 'cat-1', price: 30, availability: 'UNAVAILABLE' },
            ]),
            reactivateProductOk(BASE, 'p1'),
        );
        await renderProductComponent(ProductsPage);
        await screen.findByText('Calabresa');
        fireEvent.click(screen.getByRole('button', { name: 'Tornar disponível' }));
        await waitFor(() => expect(screen.getByText('Produto marcado como disponível.')).toBeTruthy());
    });
});
