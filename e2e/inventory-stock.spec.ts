import { test, expect, Page } from '@playwright/test';

/**
 * Feature 025 — painel de Estoque (T069): listar insumos com situação, alerta de
 * estoque baixo e registrar uma entrada, por interceptação de rede.
 */

const LOW = /\/stock-items\/low-stock$/;
const LIST = /\/stock-items(\?.*)?$/;
const MOVE = /\/stock-items\/[^/]+\/movements$/;

function itemBody(over: Partial<Record<string, unknown>> = {}) {
    return {
        id: 'stk-1',
        name: 'Muçarela',
        unitOfMeasure: 'KILOGRAM',
        currentQuantity: 10,
        minimumQuantity: 5,
        belowMinimum: false,
        status: 'ACTIVE',
        createdAt: '2026-12-09T12:00:00Z',
        updatedAt: '2026-12-09T12:00:00Z',
        ...over,
    };
}

function lowBody(over: Partial<Record<string, unknown>> = {}) {
    return {
        id: 'stk-low',
        name: 'Molho de tomate',
        unitOfMeasure: 'LITER',
        currentQuantity: 2,
        minimumQuantity: 5,
        missingToMinimum: 3,
        rupture: false,
        status: 'ACTIVE',
        ...over,
    };
}

function page100<T>(content: T[]) {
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

test.describe('Estoque — insumos e situação', () => {
    test('lista insumos, mostra badges e o alerta de estoque baixo', async ({ page }) => {
        await page.route(LOW, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([lowBody()]) }),
        );
        await page.route(LIST, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(page100([itemBody(), itemBody({ id: 'stk-low', name: 'Molho de tomate', unitOfMeasure: 'LITER', currentQuantity: 2, belowMinimum: true })])),
            }),
        );
        await seedStaff(page);

        await page.goto('/admin/estoque');
        await expect(page.getByRole('cell', { name: 'Muçarela' })).toBeVisible();
        await expect(page.locator('.stock__badge', { hasText: 'OK' })).toBeVisible();
        await expect(page.locator('.stock__badge', { hasText: 'Repor já' })).toBeVisible();
        // Banner de reposição no topo.
        await expect(page.locator('.stock__alert')).toContainText('abaixo do mínimo');
        await expect(page.locator('.stock__alert')).toContainText('Molho de tomate');
    });

    test('registra uma entrada e fecha o formulário', async ({ page }) => {
        await page.route(LOW, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) }),
        );
        await page.route(LIST, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(page100([itemBody()])) }),
        );
        await page.route(MOVE, (route) => {
            if (route.request().method() === 'POST') {
                return route.fulfill({
                    status: 201,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        id: 'mov-1',
                        stockItemId: 'stk-1',
                        type: 'ENTRY',
                        quantity: 4,
                        reason: null,
                        orderId: null,
                        productId: null,
                        occurredAt: '2026-12-09T12:30:00Z',
                    }),
                });
            }
            return route.continue();
        });
        await seedStaff(page);

        await page.goto('/admin/estoque');
        await page.getByRole('button', { name: '+ Entrada' }).first().click();
        await expect(page.getByRole('heading', { name: /Movimentar/ })).toBeVisible();
        await page.locator('.stock__panel input[type="number"]').fill('4');
        await page.getByRole('button', { name: 'Registrar' }).click();
        // Após o sucesso o painel fecha.
        await expect(page.getByRole('heading', { name: /Movimentar/ })).toBeHidden();
    });
});
