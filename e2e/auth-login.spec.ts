import { test, expect, Page } from '@playwright/test';

/**
 * US1 — Login e direcionamento por papel. O backend 013 é simulado por interceptação de rede
 * (sem servidor real); a resposta traz papéis em código de API (inglês), traduzidos no front.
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

async function signIn(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.getByLabel('E-mail').fill('pessoa@exemplo.com');
    await page.getByLabel('Senha').fill('12345678');
    await page.getByRole('button', { name: 'Entrar' }).click();
}

test.describe('Login por papel (US1)', () => {
    test('cliente entra e vai para a loja', async ({ page }) => {
        await stubLogin(page, ['CUSTOMER']);
        await signIn(page);

        await expect(page.getByRole('heading', { name: 'Bem-vindo à Pizzify' })).toBeVisible();
    });

    test('equipe entra e vai para o painel', async ({ page }) => {
        await stubLogin(page, ['ADMIN']);
        await signIn(page);

        await expect(page).toHaveURL(/\/admin$/);
        await expect(page.getByRole('heading', { name: 'Visão geral' })).toBeVisible();
    });

    test('entregador entra e vai para as entregas', async ({ page }) => {
        await stubLogin(page, ['DELIVERY']);
        await signIn(page);

        await expect(page).toHaveURL(/\/entregador$/);
        await expect(page.getByRole('heading', { name: 'Minhas entregas' })).toBeVisible();
    });

    test('credencial inválida mostra a mesma mensagem genérica', async ({ page }) => {
        await page.route('**/auth/login', (route) =>
            route.fulfill({
                status: 401,
                contentType: 'application/json',
                body: JSON.stringify({
                    errors: [{ code: 'auth.credentials.invalid', message: 'Credencial inválida.' }],
                }),
            }),
        );
        await signIn(page);

        await expect(page.getByRole('alert')).toContainText('Credencial inválida');
        await expect(page).toHaveURL(/\/acesso/);
    });
});
