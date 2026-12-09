import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    categoriesPage,
    createProductOk,
    createProductDuplicate,
    createProductInvalidCategory,
} from '@testing/msw';
import { PRODUCT_BASE as BASE, renderProductComponent } from '@testing/render/product.render';
import { ProductForm } from '../product-form';

async function renderForm(): Promise<void> {
    await renderProductComponent(ProductForm);
    // O select de categorias é preenchido no init (GET /categories ACTIVE).
    await screen.findByRole('option', { name: 'Pizzas' });
}

function fillValid(): void {
    fireEvent.input(screen.getByLabelText('Nome'), { target: { value: 'Margherita' } });
    fireEvent.change(screen.getByLabelText('Categoria'), { target: { value: 'cat-1' } });
    fireEvent.input(screen.getByLabelText('Preço (R$)'), { target: { value: '39,90' } });
}

describe('ProductForm (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    beforeEach(() => {
        mswServer.use(categoriesPage(BASE, [{ id: 'cat-1', name: 'Pizzas' }]));
    });

    it('cadastra um produto válido e navega para o cardápio', async () => {
        mswServer.use(createProductOk(BASE, { id: 'p9', name: 'Margherita' }));
        await renderForm();
        const router = TestBed.inject(Router);
        const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
        fillValid();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));
        await waitFor(() => expect(navigate).toHaveBeenCalledWith(['/admin/cardapio']));
    });

    it('acumula erros locais (nome e preço) sem chamar o backend', async () => {
        await renderForm();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));
        await waitFor(() => expect(screen.getByText('Nome é obrigatório.')).toBeTruthy());
        expect(screen.getByText('Preço é obrigatório.')).toBeTruthy();
        expect(screen.getByText('Categoria é obrigatória.')).toBeTruthy();
    });

    it('reflete categoria inválida do backend (422)', async () => {
        mswServer.use(createProductInvalidCategory(BASE));
        await renderForm();
        fillValid();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));
        await waitFor(() =>
            expect(screen.getByText('A categoria deve existir e estar ativa.')).toBeTruthy(),
        );
    });

    it('reflete conflito de nome do backend (409)', async () => {
        mswServer.use(createProductDuplicate(BASE));
        await renderForm();
        fillValid();
        fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));
        await waitFor(() =>
            expect(
                screen.getByText('Já existe um produto com esse nome nesta categoria.'),
            ).toBeTruthy(),
        );
    });
});
