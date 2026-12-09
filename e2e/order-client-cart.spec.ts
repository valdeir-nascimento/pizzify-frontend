import { test, expect, Page } from '@playwright/test';

/**
 * Feature 019 — autosserviço do cliente (T042 carrinho + T049 acompanhamento):
 * adicionar na vitrine, finalizar pelo carrinho e acompanhar em /meus-pedidos.
 */

const CATEGORIES = /\/categories(\?.*)?$/;
const PRODUCTS = /\/products(\?.*)?$/;
const ADDRESSES = /\/customers\/[^/?]+\/addresses(\?.*)?$/;
const ORDERS = /\/orders(\?.*)?$/;
const ORDER_BY_ID = /\/orders\/[^/?]+$/;

function now() {
    return '2026-12-08T12:00:00Z';
}

function orderBody(over: Partial<Record<string, unknown>> = {}) {
    return {
        id: 'ord-7',
        customerId: 'cus-1',
        customerName: 'Maria Souza',
        customerPhone: '+55 11 99999-0000',
        deliveryType: 'DELIVERY',
        deliveryAddress: {
            street: 'Rua das Pizzas',
            number: '100',
            complement: null,
            district: 'Centro',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01001-000',
        },
        items: [{ productId: 'prod-1', productName: 'Margherita', unitPrice: 39.9, quantity: 1, subtotal: 39.9 }],
        total: 39.9,
        status: 'RECEIVED',
        createdAt: now(),
        updatedAt: now(),
        ...over,
    };
}

async function seedClient(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate(() => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'cli', roles: ['CLIENTE'] } }),
        );
        localStorage.setItem('pizzify.customer-link', JSON.stringify({ cli: 'cus-1' }));
        localStorage.removeItem('pizzify.cart');
    });
}

async function stubMenu(page: Page): Promise<void> {
    await page.route(CATEGORIES, (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                content: [{ id: 'cat-1', name: 'Pizzas', status: 'ACTIVE', createdAt: now(), updatedAt: now() }],
                page: 0,
                size: 100,
                totalElements: 1,
                totalPages: 1,
            }),
        }),
    );
    await page.route(PRODUCTS, (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                content: [
                    {
                        id: 'prod-1',
                        name: 'Margherita',
                        description: null,
                        categoryId: 'cat-1',
                        price: 39.9,
                        availability: 'AVAILABLE',
                        createdAt: now(),
                        updatedAt: now(),
                    },
                ],
                page: 0,
                size: 100,
                totalElements: 1,
                totalPages: 1,
            }),
        }),
    );
}

test.describe('Pedidos — autosserviço do cliente', () => {
    test('adiciona na vitrine, finaliza pelo carrinho e vai ao acompanhamento', async ({ page }) => {
        await stubMenu(page);
        await page.route(ADDRESSES, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([
                    {
                        id: 'addr-1',
                        street: 'Rua das Pizzas',
                        number: '100',
                        complement: null,
                        district: 'Centro',
                        city: 'São Paulo',
                        state: 'SP',
                        zipCode: '01001-000',
                    },
                ]),
            }),
        );
        await page.route(ORDER_BY_ID, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(orderBody()) }),
        );
        await page.route(ORDERS, (route) => {
            if (route.request().method() === 'POST') {
                return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(orderBody()) });
            }
            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ content: [orderBody()], page: 0, size: 20, totalElements: 1, totalPages: 1 }),
            });
        });
        await seedClient(page);

        await page.goto('/cardapio');
        await expect(page.getByText('Margherita')).toBeVisible();
        await page.getByRole('button', { name: 'Adicionar ao carrinho' }).click();
        await expect(page.getByText('Margherita adicionado ao carrinho.')).toBeVisible();

        await page.goto('/carrinho');
        await page.getByLabel('Endereço de entrega').selectOption('addr-1');
        await page.getByRole('button', { name: 'Finalizar pedido' }).click();

        await expect(page).toHaveURL(/\/meus-pedidos\/ord-7$/);
        await expect(page.getByText('Recebido')).toBeVisible();
    });

    test('lista os pedidos do cliente em /meus-pedidos', async ({ page }) => {
        await page.route(ORDERS, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    content: [orderBody({ status: 'PREPARING' })],
                    page: 0,
                    size: 20,
                    totalElements: 1,
                    totalPages: 1,
                }),
            }),
        );
        await seedClient(page);

        await page.goto('/meus-pedidos');
        await expect(page.getByText('Em preparo')).toBeVisible();
        await expect(page.getByText(/39,90/)).toBeVisible();
    });
});
