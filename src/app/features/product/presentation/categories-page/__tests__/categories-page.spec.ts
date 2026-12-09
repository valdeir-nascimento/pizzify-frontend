import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    categoriesPage,
    createCategoryOk,
    createCategoryDuplicate,
    deactivateCategoryHasProducts,
    deactivateCategoryOk,
} from '@testing/msw';
import { PRODUCT_BASE as BASE, renderProductComponent } from '@testing/render/product.render';
import { CategoriesPage } from '../categories-page';

async function openAddForm(): Promise<void> {
    fireEvent.click(await screen.findByRole('button', { name: 'Nova categoria' }));
    await screen.findByLabelText('Nome');
}

describe('CategoriesPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('lista categorias existentes', async () => {
        mswServer.use(categoriesPage(BASE, [{ id: 'c1', name: 'Pizzas' }]));
        await renderProductComponent(CategoriesPage);
        expect(await screen.findByText('Pizzas')).toBeTruthy();
    });

    it('cria categoria e exibe aviso', async () => {
        mswServer.use(
            categoriesPage(BASE, [{ id: 'c1', name: 'Pizzas' }]),
            createCategoryOk(BASE, { id: 'c2', name: 'Bebidas' }),
        );
        await renderProductComponent(CategoriesPage);
        await openAddForm();
        fireEvent.input(screen.getByLabelText('Nome'), { target: { value: 'Bebidas' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await waitFor(() => expect(screen.getByText('Categoria criada.')).toBeTruthy());
    });

    it('mostra conflito de nome (409)', async () => {
        mswServer.use(
            categoriesPage(BASE, [{ id: 'c1', name: 'Pizzas' }]),
            createCategoryDuplicate(BASE),
        );
        await renderProductComponent(CategoriesPage);
        await openAddForm();
        fireEvent.input(screen.getByLabelText('Nome'), { target: { value: 'Pizzas' } });
        fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
        await waitFor(() =>
            expect(screen.getByText('Já existe uma categoria com esse nome.')).toBeTruthy(),
        );
    });

    it('desativa categoria sem produtos', async () => {
        mswServer.use(
            categoriesPage(BASE, [{ id: 'c1', name: 'Pizzas', status: 'ACTIVE' }]),
            deactivateCategoryOk(BASE, 'c1'),
        );
        await renderProductComponent(CategoriesPage);
        await screen.findByText('Pizzas');
        fireEvent.click(screen.getByRole('button', { name: 'Desativar' }));
        await waitFor(() => expect(screen.getByText('Categoria desativada.')).toBeTruthy());
    });

    it('bloqueia desativação com produtos associados (409)', async () => {
        mswServer.use(
            categoriesPage(BASE, [{ id: 'c1', name: 'Pizzas', status: 'ACTIVE' }]),
            deactivateCategoryHasProducts(BASE, 'c1'),
        );
        await renderProductComponent(CategoriesPage);
        await screen.findByText('Pizzas');
        fireEvent.click(screen.getByRole('button', { name: 'Desativar' }));
        await waitFor(() =>
            expect(screen.getByText('Há produtos associados; reassocie-os antes.')).toBeTruthy(),
        );
    });
});
