import { test, expect, Page } from '@playwright/test';

/**
 * US2 — Auto-registro de cliente. O 201 do registro não traz token; o front faz autologin
 * (chamada encadeada a /auth/login) e entra como cliente. Backend simulado por interceptação.
 */

async function stubRegisterAndLogin(page: Page): Promise<void> {
    await page.route('**/auth/register', (route) =>
        route.fulfill({
            status: 201,
            contentType: 'application/json',
            body: JSON.stringify({
                id: 'acc-novo',
                loginIdentifier: 'novo@exemplo.com',
                roles: ['CUSTOMER'],
                status: 'ACTIVE',
                createdAt: '2026-12-08T12:00:00Z',
                updatedAt: '2026-12-08T12:00:00Z',
            }),
        }),
    );
    await page.route('**/auth/login', (route) =>
        route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                accessToken: 'jwt-e2e',
                tokenType: 'Bearer',
                expiresAt: '2999-01-01T00:00:00Z',
                roles: ['CUSTOMER'],
            }),
        }),
    );
}

test.describe('Auto-registro de cliente (US2)', () => {
    test('registro entra autenticado na loja como cliente', async ({ page }) => {
        await stubRegisterAndLogin(page);

        await page.goto('/acesso');
        await page.getByRole('tab', { name: 'Criar conta' }).click();
        await page.getByLabel('E-mail').fill('novo@exemplo.com');
        await page.getByLabel('Senha').fill('12345678');
        await page.getByRole('button', { name: 'Criar conta' }).click();

        await expect(page.getByRole('heading', { name: 'Bem-vindo à Pizzify' })).toBeVisible();
        // Portador autenticado: o cabeçalho passa a oferecer "Sair".
        await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible();
    });

    test('e-mail já em uso é sinalizado no formulário', async ({ page }) => {
        await page.route('**/auth/register', (route) =>
            route.fulfill({
                status: 409,
                contentType: 'application/json',
                body: JSON.stringify({
                    errors: [
                        { code: 'auth.email.duplicate', message: 'E-mail já em uso.', field: 'email' },
                    ],
                }),
            }),
        );

        await page.goto('/acesso');
        await page.getByRole('tab', { name: 'Criar conta' }).click();
        await page.getByLabel('E-mail').fill('existente@exemplo.com');
        await page.getByLabel('Senha').fill('12345678');
        await page.getByRole('button', { name: 'Criar conta' }).click();

        await expect(page.getByText('E-mail já em uso.')).toBeVisible();
    });
});
