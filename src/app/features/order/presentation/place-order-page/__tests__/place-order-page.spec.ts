import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { screen, fireEvent, waitFor } from '@testing-library/angular';
import {
    mswServer,
    customersLookupOk,
    productsLookupOk,
    placeOrderOk,
    placeOrderValidation,
} from '@testing/msw';
import { ORDER_BASE as BASE, renderOrderComponent } from '@testing/render/order.render';
import { PlaceOrderPage } from '../place-order-page';

async function selectPickupWithItem(): Promise<void> {
    await screen.findByText(/Margherita/);
    fireEvent.change(screen.getByLabelText('Tipo'), { target: { value: 'RETIRADA' } });
    fireEvent.change(screen.getByLabelText('Cliente'), { target: { value: 'cus-1' } });
    fireEvent.change(screen.getByLabelText('Produto'), { target: { value: 'prod-1' } });
    fireEvent.input(screen.getByLabelText('Quantidade'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar item' }));
    await screen.findByText('Margherita');
}

describe('PlaceOrderPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('carrega clientes e produtos', async () => {
        mswServer.use(
            customersLookupOk(BASE, [{ id: 'cus-1', name: 'Maria Souza' }]),
            productsLookupOk(BASE, [{ id: 'prod-1', name: 'Margherita', price: 39.9 }]),
        );
        await renderOrderComponent(PlaceOrderPage);
        expect(await screen.findByText('Maria Souza')).toBeTruthy();
        expect(await screen.findByText(/Margherita/)).toBeTruthy();
    });

    it('registra pedido de retirada e navega ao detalhe', async () => {
        mswServer.use(
            customersLookupOk(BASE, [{ id: 'cus-1', name: 'Maria Souza' }]),
            productsLookupOk(BASE, [{ id: 'prod-1', name: 'Margherita', price: 39.9 }]),
            placeOrderOk(BASE, { id: 'ord-9' }),
        );
        await renderOrderComponent(PlaceOrderPage);
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
        await selectPickupWithItem();
        fireEvent.click(screen.getByRole('button', { name: 'Registrar pedido' }));
        await waitFor(() => expect(navigate).toHaveBeenCalledWith(['/admin/pedidos', 'ord-9']));
    });

    it('reflete erro de validação do backend (422) nos itens', async () => {
        mswServer.use(
            customersLookupOk(BASE, [{ id: 'cus-1', name: 'Maria Souza' }]),
            productsLookupOk(BASE, [{ id: 'prod-1', name: 'Margherita', price: 39.9 }]),
            placeOrderValidation(BASE, [
                { code: 'order.item.product.invalid', message: 'Produto indisponível ou inexistente.', field: 'items' },
            ]),
        );
        await renderOrderComponent(PlaceOrderPage);
        await selectPickupWithItem();
        fireEvent.click(screen.getByRole('button', { name: 'Registrar pedido' }));
        await waitFor(() =>
            expect(screen.getByText('Produto indisponível ou inexistente.')).toBeTruthy(),
        );
    });
});
