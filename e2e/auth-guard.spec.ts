import { test, expect, Page } from '@playwright/test';

/**
 * US3 — Proteção por papel na interface: sem sessão → acesso com returnUrl (e retorno após login);
 * papel insuficiente → "acesso não autorizado".
 */

async function stubLogin(page: Page, roles: readonly string[]): Promise<void> {
    await page.route('**/auth/login', (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                accessToken: 'jwt-e2e',
                tokenType: 'Bearer',
                expiresAt: '2999-01-01T00:00:00Z',
                roles,
            }),
        }),
    );
}

async function seedSession(page: Page, roles: readonly string[]): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate((r) => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'pessoa', roles: r } }),
        );
    }, roles);
}

test.describe('Proteção por papel (US3)', () => {
    test('acesso sem sessão desvia ao acesso preservando o destino (returnUrl)', async ({ page }) => {
        await page.goto('/admin');

        await expect(page).toHaveURL(/\/acesso\?returnUrl=%2Fadmin/);
        await expect(page.getByRole('tab', { name: 'Entrar' })).toBeVisible();
    });

    test('após o login o usuário volta ao destino pretendido', async ({ page }) => {
        await stubLogin(page, ['ADMIN']);
        await page.goto('/admin');
        await expect(page).toHaveURL(/returnUrl=%2Fadmin/);

        await page.getByLabel('E-mail').fill('admin@pizzify.com');
        await page.getByLabel('Senha').fill('12345678');
        await page.getByRole('button', { name: 'Entrar' }).click();

        await expect(page).toHaveURL(/\/admin$/);
        await expect(page.getByRole('heading', { name: 'Visão geral' })).toBeVisible();
    });

    test('papel insuficiente cai em "acesso não autorizado"', async ({ page }) => {
        await seedSession(page, ['CLIENTE']);

        await page.goto('/admin');

        await expect(page).toHaveURL(/\/nao-autorizado/);
        await expect(page.getByRole('heading', { name: 'Acesso não autorizado' })).toBeVisible();
    });
});
