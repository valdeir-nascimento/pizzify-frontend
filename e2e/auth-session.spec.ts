import { test, expect, Page } from '@playwright/test';

/**
 * US4 — Sair e continuidade da sessão: logout limpa a sessão e volta ao acesso;
 * o reload preserva a sessão (restaurada do armazenamento local).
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

async function signInAsCustomer(page: Page): Promise<void> {
    await stubLogin(page, ['CUSTOMER']);
    await page.goto('/acesso');
    await page.getByLabel('E-mail').fill('cliente@exemplo.com');
    await page.getByLabel('Senha').fill('12345678');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible();
}

test.describe('Sessão e logout (US4)', () => {
    test('logout limpa a sessão e volta ao acesso', async ({ page }) => {
        await signInAsCustomer(page);

        await page.getByRole('button', { name: 'Sair' }).click();

        await expect(page).toHaveURL(/\/acesso/);
        const token = await page.evaluate(() => localStorage.getItem('pizzify.session'));
        expect(token).toBeNull();
    });

    test('o reload preserva a sessão e a superfície', async ({ page }) => {
        await signInAsCustomer(page);

        await page.reload();

        // Continua autenticado: o cabeçalho ainda oferece "Sair".
        await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Bem-vindo à Pizzify' })).toBeVisible();
    });
});
