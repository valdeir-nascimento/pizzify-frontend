import { test, expect, Page } from '@playwright/test';

/**
 * US5 — Gestão de contas pelo administrador: lista/consulta/provisão em /admin/contas,
 * área exclusiva do ADMINISTRADOR. Backend simulado por interceptação de rede.
 */

const ACCOUNTS_PATH = /\/accounts(\?.*)?$/;

async function stubAccountsList(page: Page): Promise<void> {
    await page.route(ACCOUNTS_PATH, (route) => {
        if (route.request().method() !== 'GET') {
            return route.continue();
        }
        return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                content: [
                    {
                        id: 'a1',
                        loginIdentifier: 'gerente@pizzify.com',
                        roles: ['MANAGER'],
                        status: 'ACTIVE',
                        createdAt: '2026-12-08T12:00:00Z',
                        updatedAt: '2026-12-08T12:00:00Z',
                    },
                ],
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
            JSON.stringify({ token: 't', principal: { subject: 'admin', roles: r } }),
        );
    }, roles);
}

test.describe('Gestão de contas (US5)', () => {
    test('admin lista as contas em /admin/contas', async ({ page }) => {
        await stubAccountsList(page);
        await seedSession(page, ['ADMINISTRADOR']);

        await page.goto('/admin/contas');

        await expect(page.getByRole('heading', { name: 'Contas de acesso' })).toBeVisible();
        await expect(page.getByText('gerente@pizzify.com')).toBeVisible();
    });

    test('admin abre o formulário de provisão', async ({ page }) => {
        await stubAccountsList(page);
        await seedSession(page, ['ADMINISTRADOR']);
        await page.goto('/admin/contas');

        await page.getByRole('link', { name: 'Nova conta' }).click();

        await expect(page).toHaveURL(/\/admin\/contas\/nova$/);
        await expect(page.getByRole('heading', { name: 'Provisionar conta' })).toBeVisible();
    });

    test('não-administrador é bloqueado da gestão de contas', async ({ page }) => {
        await seedSession(page, ['GERENTE']);

        await page.goto('/admin/contas');

        await expect(page).toHaveURL(/\/nao-autorizado/);
        await expect(page.getByRole('heading', { name: 'Acesso não autorizado' })).toBeVisible();
    });
});
