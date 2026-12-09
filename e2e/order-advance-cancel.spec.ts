import { test, expect, Page } from '@playwright/test';

/**
 * Feature 019 — ciclo de vida do pedido (T046): a equipe avança o status
 * (entrega e retirada), cancela, e no estado terminal não há como avançar.
 */

const ORDER_BY_ID = /\/orders\/[^/?]+$/;
const ADVANCE = /\/orders\/[^/?]+\/advance$/;
const CANCEL = /\/orders\/[^/?]+\/cancel$/;

const DELIVERY_FLOW = ['RECEIVED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const PICKUP_FLOW = ['RECEIVED', 'PREPARING', 'READY_FOR_PICKUP', 'DELIVERED'];

function now() {
    return '2026-12-08T12:00:00Z';
}

function orderBody(status: string, deliveryType: 'DELIVERY' | 'PICKUP') {
    return {
        id: 'ord-1',
        customerId: 'cus-1',
        customerName: 'Maria Souza',
        customerPhone: '+55 11 99999-0000',
        deliveryType,
        deliveryAddress:
            deliveryType === 'DELIVERY'
                ? {
                      street: 'Rua das Pizzas',
                      number: '100',
                      complement: null,
                      district: 'Centro',
                      city: 'São Paulo',
                      state: 'SP',
                      zipCode: '01001-000',
                  }
                : null,
        items: [{ productId: 'prod-1', productName: 'Margherita', unitPrice: 39.9, quantity: 2, subtotal: 79.8 }],
        total: 79.8,
        status,
        createdAt: now(),
        updatedAt: now(),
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

/** Instala um backend de pedido com estado mutável que avança pelo fluxo dado. */
async function stubOrder(page: Page, flow: string[], deliveryType: 'DELIVERY' | 'PICKUP'): Promise<void> {
    const state = { index: 0 };
    await page.route(ADVANCE, (route) => {
        state.index = Math.min(state.index + 1, flow.length - 1);
        return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(orderBody(flow[state.index], deliveryType)),
        });
    });
    await page.route(CANCEL, (route) => {
        state.index = flow.length; // fora do fluxo = cancelado
        return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(orderBody('CANCELLED', deliveryType)),
        });
    });
    await page.route(ORDER_BY_ID, (route) => {
        const status = state.index >= flow.length ? 'CANCELLED' : flow[state.index];
        return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(orderBody(status, deliveryType)),
        });
    });
}

test.describe('Pedidos — ciclo de vida (equipe)', () => {
    test('avança um pedido de entrega até o estado terminal', async ({ page }) => {
        await stubOrder(page, DELIVERY_FLOW, 'DELIVERY');
        await seedStaff(page);

        await page.goto('/admin/pedidos/ord-1');
        await expect(page.getByText('Recebido')).toBeVisible();

        await page.getByRole('button', { name: 'Avançar' }).click();
        await expect(page.getByText('Em preparo')).toBeVisible();

        await page.getByRole('button', { name: 'Avançar' }).click();
        await expect(page.getByText('Saiu para entrega')).toBeVisible();

        await page.getByRole('button', { name: 'Avançar' }).click();
        await expect(page.getByText('Entregue')).toBeVisible();

        // Estado terminal: não há mais como avançar nem cancelar.
        await expect(page.getByRole('button', { name: 'Avançar' })).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Cancelar pedido' })).toHaveCount(0);
    });

    test('avança um pedido de retirada pela trilha de retirada', async ({ page }) => {
        await stubOrder(page, PICKUP_FLOW, 'PICKUP');
        await seedStaff(page);

        await page.goto('/admin/pedidos/ord-1');
        await page.getByRole('button', { name: 'Avançar' }).click();
        await expect(page.getByText('Em preparo')).toBeVisible();

        await page.getByRole('button', { name: 'Avançar' }).click();
        await expect(page.getByText('Pronto para retirada')).toBeVisible();

        await page.getByRole('button', { name: 'Avançar' }).click();
        await expect(page.getByText('Entregue')).toBeVisible();
    });

    test('cancela um pedido recebido', async ({ page }) => {
        await stubOrder(page, DELIVERY_FLOW, 'DELIVERY');
        await seedStaff(page);

        await page.goto('/admin/pedidos/ord-1');
        await page.getByRole('button', { name: 'Cancelar pedido' }).click();

        await expect(page.getByText('Cancelado')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Avançar' })).toHaveCount(0);
    });
});
