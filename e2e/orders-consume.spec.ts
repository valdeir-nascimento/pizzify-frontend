import { test, expect, Page } from '@playwright/test';

/**
 * Feature 025 — baixa de estoque por pedido no painel de Pedidos (T072):
 * dar baixa (sucesso) e tratar a baixa já registrada (409), por interceptação de rede.
 */

const CUSTOMERS = /\/customers(\?.*)?$/;
const ORDERS = /\/orders(\?.*)?$/;
const CONSUMPTIONS = /\/order-consumptions$/;

function orderBody() {
    return {
        id: 'ord-1',
        customerId: 'cus-1',
        customerName: 'Maria Souza',
        customerPhone: '+55 11 99999-0000',
        deliveryType: 'DELIVERY',
        deliveryAddress: null,
        items: [{ productId: 'prod-1', productName: 'Margherita', unitPrice: 39.9, quantity: 2, subtotal: 79.8 }],
        total: 79.8,
        status: 'PREPARING',
        createdAt: '2026-12-09T12:00:00Z',
        updatedAt: '2026-12-09T12:00:00Z',
    };
}

function consumptionBody() {
    return {
        id: 'con-1',
        orderId: 'ord-1',
        consumedAt: '2026-12-09T13:00:00Z',
        lines: [{ productId: 'prod-1', stockItemId: 'stk-1', quantity: 0.4, ignored: false }],
    };
}

async function seedStaff(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate(() => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'eq', roles: ['GERENTE'] } }),
        );
    });
}

async function stubBoard(page: Page): Promise<void> {
    await page.route(CUSTOMERS, (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ content: [], page: 0, size: 100, totalElements: 0, totalPages: 0 }),
        }),
    );
    await page.route(ORDERS, (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ content: [orderBody()], page: 0, size: 100, totalElements: 1, totalPages: 1 }),
        }),
    );
}

test.describe('Pedidos — baixa de estoque', () => {
    test('dá baixa no estoque e mostra o consumo', async ({ page }) => {
        await stubBoard(page);
        await page.route(CONSUMPTIONS, (route) => {
            if (route.request().method() === 'POST') {
                return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(consumptionBody()) });
            }
            return route.continue();
        });
        await seedStaff(page);

        await page.goto('/admin/pedidos');
        // O botão fica no rodapé do card do quadro (coluna com scroll horizontal);
        // despacha o clique direto ao elemento para não depender do layout do quadro.
        await page.getByRole('button', { name: 'Dar baixa no estoque' }).dispatchEvent('click');
        await expect(page.getByText(/Baixa de estoque registrada/)).toBeVisible();
        await expect(page.getByRole('heading', { name: /Consumo do pedido/ })).toBeVisible();
    });

    test('informa quando o pedido já teve baixa (409)', async ({ page }) => {
        await stubBoard(page);
        await page.route(CONSUMPTIONS, (route) => {
            if (route.request().method() === 'POST') {
                return route.fulfill({
                    status: 409,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        errors: [{ code: 'inventory.consumption.already_exists', message: 'Este pedido já teve a baixa de estoque registrada.' }],
                    }),
                });
            }
            return route.continue();
        });
        await seedStaff(page);

        await page.goto('/admin/pedidos');
        await page.getByRole('button', { name: 'Dar baixa no estoque' }).dispatchEvent('click');
        await expect(page.getByText('Este pedido já teve a baixa de estoque registrada.')).toBeVisible();
    });
});
