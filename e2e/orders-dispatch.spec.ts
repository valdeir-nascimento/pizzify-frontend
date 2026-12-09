import { test, expect, Page } from '@playwright/test';

/**
 * Feature 020 — ação "Enviar para a cozinha" no painel de pedidos (T045):
 * abre a comanda a partir de um pedido Recebido e trata a comanda duplicada.
 */

const CUSTOMERS = /\/customers(\?.*)?$/;
const ORDERS = /\/orders(\?.*)?$/;
const KITCHEN_TICKETS = /\/kitchen\/tickets$/;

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

async function seedStaff(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate(() => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'eq', roles: ['GERENTE'] } }),
        );
    });
}

async function stubOrdersBoard(page: Page): Promise<void> {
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

test.describe('Pedidos — enviar para a cozinha', () => {
    test('envia um pedido para a cozinha e informa sucesso', async ({ page }) => {
        await stubOrdersBoard(page);
        await page.route(KITCHEN_TICKETS, (route) => {
            if (route.request().method() === 'POST') {
                return route.fulfill({
                    status: 201,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        id: 'tkt-1',
                        orderId: 'ord-1',
                        status: 'QUEUED',
                        items: [{ productId: 'prod-1', productName: 'Margherita', quantity: 2 }],
                        openedAt: '2026-12-09T12:00:00Z',
                        startedAt: null,
                        readyAt: null,
                        cancelledAt: null,
                    }),
                });
            }
            return route.continue();
        });
        await seedStaff(page);

        await page.goto('/admin/pedidos');
        await page.getByRole('button', { name: 'Enviar para a cozinha' }).click();
        await expect(page.getByText(/enviado para a cozinha/)).toBeVisible();
    });

    test('informa quando o pedido já tem comanda (duplicada)', async ({ page }) => {
        await stubOrdersBoard(page);
        await page.route(KITCHEN_TICKETS, (route) => {
            if (route.request().method() === 'POST') {
                return route.fulfill({
                    status: 409,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        errors: [{ code: 'kitchen.ticket.duplicate', message: 'Este pedido já está na cozinha.' }],
                    }),
                });
            }
            return route.continue();
        });
        await seedStaff(page);

        await page.goto('/admin/pedidos');
        await page.getByRole('button', { name: 'Enviar para a cozinha' }).click();
        await expect(page.getByText('Este pedido já está na cozinha.')).toBeVisible();
    });
});
