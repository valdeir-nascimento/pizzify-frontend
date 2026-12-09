import { test, expect, Page } from '@playwright/test';

/**
 * Feature 019 — gestão de pedidos pela equipe (T037): registrar (entrega e retirada)
 * e listar/filtrar, por interceptação de rede.
 */

const CUSTOMERS = /\/customers(\?.*)?$/;
const ADDRESSES = /\/customers\/[^/?]+\/addresses(\?.*)?$/;
const PRODUCTS = /\/products(\?.*)?$/;
const ORDERS = /\/orders(\?.*)?$/;
const ORDER_BY_ID = /\/orders\/[^/?]+$/;

function now() {
    return '2026-12-08T12:00:00Z';
}

function orderBody(over: Partial<Record<string, unknown>> = {}) {
    return {
        id: 'ord-1',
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
        items: [{ productId: 'prod-1', productName: 'Margherita', unitPrice: 39.9, quantity: 2, subtotal: 79.8 }],
        total: 79.8,
        status: 'RECEIVED',
        createdAt: now(),
        updatedAt: now(),
        ...over,
    };
}

function lookupPage(content: unknown[]) {
    return { content, page: 0, size: 100, totalElements: content.length, totalPages: 1 };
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

async function stubLookups(page: Page): Promise<void> {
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
    await page.route(CUSTOMERS, (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(lookupPage([{ id: 'cus-1', name: 'Maria Souza', phone: '+55 11 99999-0000', status: 'ACTIVE' }])),
        }),
    );
    await page.route(PRODUCTS, (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(lookupPage([{ id: 'prod-1', name: 'Margherita', price: 39.9, availability: 'AVAILABLE' }])),
        }),
    );
}

test.describe('Pedidos — gestão (equipe)', () => {
    test('registra pedido de entrega e abre o detalhe', async ({ page }) => {
        await stubLookups(page);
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
        await seedStaff(page);

        await page.goto('/admin/pedidos/novo');
        await page.getByLabel('Cliente').selectOption('cus-1');
        await page.getByLabel('Endereço').selectOption('addr-1');
        await page.getByLabel('Produto').selectOption('prod-1');
        await page.getByLabel('Quantidade').fill('2');
        await page.getByRole('button', { name: 'Adicionar item' }).click();
        await page.getByRole('button', { name: 'Registrar pedido' }).click();

        await expect(page).toHaveURL(/\/admin\/pedidos\/ord-1$/);
        await expect(page.getByText('Em preparo')).toHaveCount(0);
        await expect(page.getByText('Recebido')).toBeVisible();
    });

    test('registra pedido de retirada sem endereço', async ({ page }) => {
        await stubLookups(page);
        const pickup = orderBody({ deliveryType: 'PICKUP', deliveryAddress: null });
        await page.route(ORDER_BY_ID, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(pickup) }),
        );
        await page.route(ORDERS, (route) =>
            route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(pickup) }),
        );
        await seedStaff(page);

        await page.goto('/admin/pedidos/novo');
        await page.getByLabel('Tipo').selectOption('RETIRADA');
        await page.getByLabel('Cliente').selectOption('cus-1');
        await page.getByLabel('Produto').selectOption('prod-1');
        await page.getByLabel('Quantidade').fill('1');
        await page.getByRole('button', { name: 'Adicionar item' }).click();
        await page.getByRole('button', { name: 'Registrar pedido' }).click();

        await expect(page).toHaveURL(/\/admin\/pedidos\/ord-1$/);
        await expect(page.getByText('Retirada')).toBeVisible();
    });

    test('lista e filtra pedidos', async ({ page }) => {
        await stubLookups(page);
        await page.route(ORDERS, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ content: [orderBody()], page: 0, size: 20, totalElements: 1, totalPages: 1 }),
            }),
        );
        await seedStaff(page);

        await page.goto('/admin/pedidos');
        await expect(page.getByText(/79,80/)).toBeVisible();
        await page.getByRole('button', { name: 'Recebido' }).click();
        await expect(page.getByText(/79,80/)).toBeVisible();
    });
});
