import { test, expect, Page } from '@playwright/test';

/**
 * US1 — Equipe lista e consulta clientes em /admin/clientes. Backend simulado por
 * interceptação de rede. Também verifica o bloqueio por papel (papel sem acesso → 403).
 */

const LIST_PATH = /\/customers(\?.*)?$/;
const BY_ID_PATH = /\/customers\/[^/?]+(\?.*)?$/;

const CUSTOMER = {
    id: 'c1',
    name: 'Maria Silva',
    email: 'maria@exemplo.com',
    phone: '11999998888',
    status: 'ACTIVE',
    createdAt: '2026-12-08T12:00:00Z',
    updatedAt: '2026-12-08T12:00:00Z',
    addresses: [
        {
            id: 'addr-1',
            street: 'Rua A',
            number: '100',
            complement: null,
            district: 'Centro',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01001000',
            default: true,
        },
    ],
};

async function stubCustomers(page: Page): Promise<void> {
    await page.route(BY_ID_PATH, (route) => {
        if (route.request().method() !== 'GET') {
            return route.continue();
        }
        return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(CUSTOMER),
        });
    });
    await page.route(LIST_PATH, (route) => {
        if (route.request().method() !== 'GET') {
            return route.continue();
        }
        return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                content: [CUSTOMER],
                page: 0,
                size: 20,
                totalElements: 1,
                totalPages: 1,
            }),
        });
    });
}

async function seedSession(page: Page, roles: readonly string[]): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate((r) => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'equipe', roles: r } }),
        );
    }, roles);
}

test.describe('Clientes — leitura (US1)', () => {
    test('equipe lista e abre o detalhe de um cliente', async ({ page }) => {
        await stubCustomers(page);
        await seedSession(page, ['ATENDENTE']);

        await page.goto('/admin/clientes');
        await expect(page.getByRole('heading', { name: 'Clientes', exact: true })).toBeVisible();
        await expect(page.getByText('maria@exemplo.com')).toBeVisible();

        await page.getByRole('link', { name: /Maria Silva/ }).click();

        await expect(page).toHaveURL(/\/admin\/clientes\/c1$/);
        await expect(page.getByRole('heading', { name: 'Maria Silva' })).toBeVisible();
        await expect(page.getByText('11999998888')).toBeVisible();
    });

    test('papel sem acesso é bloqueado da área de clientes', async ({ page }) => {
        await seedSession(page, ['ENTREGADOR']);

        await page.goto('/admin/clientes');

        await expect(page).toHaveURL(/\/nao-autorizado/);
        await expect(page.getByRole('heading', { name: 'Acesso não autorizado' })).toBeVisible();
    });
});
