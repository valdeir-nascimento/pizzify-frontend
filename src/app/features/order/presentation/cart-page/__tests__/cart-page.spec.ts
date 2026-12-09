import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CartStore } from '@core/cart/cart-store';
import { screen, fireEvent, waitFor } from '@testing-library/angular';
import { mswServer, addressesLookupOk, placeOrderOk } from '@testing/msw';
import { ORDER_BASE as BASE, renderOrderComponent } from '@testing/render/order.render';
import { CartPage } from '../cart-page';

function seedSession(subject = 'cliente@x.com'): void {
    localStorage.setItem(
        'pizzify.session',
        JSON.stringify({ token: 't', principal: { subject, roles: ['CLIENTE'], displayName: 'cli' } }),
    );
}

function seedLink(subject = 'cliente@x.com', customerId = 'cus-1'): void {
    localStorage.setItem('pizzify.customer-link', JSON.stringify({ [subject]: customerId }));
}

function seedCart(): void {
    localStorage.setItem(
        'pizzify.cart',
        JSON.stringify([{ productId: 'prod-1', productName: 'Margherita', unitPrice: 39.9, quantity: 2 }]),
    );
}

describe('CartPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());
    beforeEach(() => localStorage.clear());

    it('carrinho vazio mostra mensagem', async () => {
        await renderOrderComponent(CartPage);
        expect(await screen.findByText('Seu carrinho está vazio.')).toBeTruthy();
    });

    it('sem vínculo de cliente bloqueia a finalização', async () => {
        seedSession();
        seedCart();
        await renderOrderComponent(CartPage);
        expect(
            await screen.findByText('Complete seu cadastro em "Minha conta" antes de finalizar o pedido.'),
        ).toBeTruthy();
        expect(screen.queryByRole('button', { name: 'Finalizar pedido' })).toBeNull();
    });

    it('finaliza entrega, limpa o carrinho e navega ao pedido', async () => {
        seedSession();
        seedLink();
        seedCart();
        mswServer.use(
            addressesLookupOk(BASE, 'cus-1', [{ id: 'addr-1' }]),
            placeOrderOk(BASE, { id: 'ord-5' }),
        );
        await renderOrderComponent(CartPage);
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
        // endereço carregado no init (entrega + vínculo): aguarda a opção aparecer
        await screen.findByText('Margherita');
        await screen.findByText(/Rua das Pizzas/);
        fireEvent.change(screen.getByLabelText('Endereço de entrega'), { target: { value: 'addr-1' } });
        fireEvent.click(screen.getByRole('button', { name: 'Finalizar pedido' }));
        await waitFor(() => expect(navigate).toHaveBeenCalledWith(['/meus-pedidos', 'ord-5']));
        expect(TestBed.inject(CartStore).items().length).toBe(0);
    });
});
