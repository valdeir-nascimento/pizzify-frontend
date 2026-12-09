import { test, expect, Page } from '@playwright/test';

/**
 * Feature 020 — painel da Cozinha (T044): listar a fila, começar preparo, marcar pronto,
 * cancelar e estado vazio, por interceptação de rede.
 */

const QUEUE = /\/kitchen\/tickets(\?.*)?$/;
const START = /\/kitchen\/tickets\/[^/]+\/start$/;
const READY = /\/kitchen\/tickets\/[^/]+\/ready$/;
const CANCEL = /\/kitchen\/tickets\/[^/]+\/cancel$/;

function ticketBody(over: Partial<Record<string, unknown>> = {}) {
    return {
        id: 'tkt-1',
        orderId: 'ord-1',
        status: 'QUEUED',
        items: [{ productId: 'prod-1', productName: 'Margherita', quantity: 2 }],
        openedAt: '2026-12-09T12:00:00Z',
        startedAt: null,
        readyAt: null,
        cancelledAt: null,
        ...over,
    };
}

function queuePage(content: unknown[]) {
    return { content, page: 0, size: 100, totalElements: content.length, totalPages: 1 };
}

async function seedKitchenStaff(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate(() => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'coz', roles: ['GERENTE'] } }),
        );
    });
}

test.describe('Cozinha — fila de produção', () => {
    test('lista comandas e começa o preparo', async ({ page }) => {
        await page.route(QUEUE, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(queuePage([ticketBody()])) }),
        );
        await page.route(START, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ticketBody({ status: 'IN_PROGRESS', startedAt: '2026-12-09T12:05:00Z' })) }),
        );
        await seedKitchenStaff(page);

        await page.goto('/admin/cozinha');
        await expect(page.getByText('2× Margherita')).toBeVisible();
        await expect(page.locator('.ticket__badge', { hasText: 'Na fila' })).toBeVisible();

        await page.getByRole('button', { name: 'Começar preparo' }).click();
        await expect(page.getByRole('button', { name: 'Marcar como pronto' })).toBeVisible();
        await expect(page.locator('.ticket__badge', { hasText: 'No forno' })).toBeVisible();
    });

    test('marca como pronto e cancela', async ({ page }) => {
        await page.route(READY, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ticketBody({ id: 'tkt-2', status: 'READY' })) }),
        );
        await page.route(CANCEL, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ticketBody({ id: 'tkt-3', status: 'CANCELLED' })) }),
        );
        await page.route(QUEUE, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(
                    queuePage([
                        ticketBody({ id: 'tkt-2', status: 'IN_PROGRESS', startedAt: '2026-12-09T12:05:00Z' }),
                        ticketBody({ id: 'tkt-3', status: 'QUEUED' }),
                    ]),
                ),
            }),
        );
        page.on('dialog', (dialog) => void dialog.accept());
        await seedKitchenStaff(page);

        await page.goto('/admin/cozinha');
        await page.getByRole('button', { name: 'Marcar como pronto' }).click();
        await expect(page.locator('.ticket__badge', { hasText: 'Pronta' })).toBeVisible();

        await page.getByRole('button', { name: 'Cancelar' }).click();
        await expect(page.locator('.ticket__badge', { hasText: 'Cancelada' })).toBeVisible();
    });

    test('estado vazio quando não há comandas', async ({ page }) => {
        await page.route(QUEUE, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(queuePage([])) }),
        );
        await seedKitchenStaff(page);

        await page.goto('/admin/cozinha');
        await expect(page.getByText('Nenhuma comanda por aqui.')).toBeVisible();
    });
});
