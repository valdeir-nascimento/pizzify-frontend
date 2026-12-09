import { test, expect, Page } from '@playwright/test';

/**
 * US3 — Equipe edita o cadastro e desativa um cliente. Cobre também a borda "já inativo"
 * (409 na desativação). Backend simulado por interceptação de rede.
 */

const LIST_PATH = /\/customers(\?.*)?$/;
const BY_ID_PATH = /\/customers\/[^/?]+(\?.*)?$/;

function customer(status: string, name = 'Maria Silva') {
    return {
        id: 'c1',
        name,
        email: 'maria@exemplo.com',
        phone: '11999998888',
        status,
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

test.describe('Clientes — edição e desativação (US3)', () => {
    test('equipe edita o cliente e volta à lista', async ({ page }) => {
        await page.route(BY_ID_PATH, (route) => {
            const method = route.request().method();
            if (method === 'PUT') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify(customer('ACTIVE', 'Maria S. Silva')),
                });
            }
            if (method === 'GET') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify(customer('ACTIVE')),
                });
            }
            return route.continue();
        });
        await page.route(LIST_PATH, (route) =>
            route.request().method() === 'GET'
                ? route.fulfill({
                      status: 200,
                      contentType: 'application/json',
                      body: JSON.stringify({
                          content: [customer('ACTIVE', 'Maria S. Silva')],
                          page: 0,
                          size: 20,
                          totalElements: 1,
                          totalPages: 1,
                      }),
                  })
                : route.continue(),
        );
        await seedSession(page, ['GERENTE']);

        await page.goto('/admin/clientes/c1/editar');
        await expect(page.getByRole('heading', { name: 'Editar cliente' })).toBeVisible();
        await expect(page.getByLabel('Nome')).toHaveValue('Maria Silva');

        await page.getByLabel('Nome').fill('Maria S. Silva');
        await page.getByRole('button', { name: 'Salvar' }).click();

        await expect(page).toHaveURL(/\/admin\/clientes$/);
    });

    test('equipe desativa o cliente (status reflete INATIVO)', async ({ page }) => {
        let deactivated = false;
        await page.route(BY_ID_PATH, (route) => {
            const method = route.request().method();
            if (method === 'DELETE') {
                deactivated = true;
                return route.fulfill({ status: 204 });
            }
            if (method === 'GET') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify(customer(deactivated ? 'INACTIVE' : 'ACTIVE')),
                });
            }
            return route.continue();
        });
        await seedSession(page, ['GERENTE']);

        await page.goto('/admin/clientes/c1');
        await page.getByRole('button', { name: 'Desativar' }).click();

        await expect(page.getByText('INATIVO')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Desativar' })).toBeHidden();
    });

    test('desativação de cliente já inativo mostra erro (409)', async ({ page }) => {
        await page.route(BY_ID_PATH, (route) => {
            const method = route.request().method();
            if (method === 'DELETE') {
                return route.fulfill({
                    status: 409,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        errors: [{ code: 'customer.already_inactive', message: 'Cliente já está inativo.' }],
                    }),
                });
            }
            if (method === 'GET') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify(customer('ACTIVE')),
                });
            }
            return route.continue();
        });
        await seedSession(page, ['GERENTE']);

        await page.goto('/admin/clientes/c1');
        await page.getByRole('button', { name: 'Desativar' }).click();

        await expect(page.getByText('Cliente já está inativo.')).toBeVisible();
    });
});
