import { test, expect, Page } from '@playwright/test';

/**
 * US1 — Equipe vê os endereços no detalhe do cliente (/admin/clientes/:id). Backend simulado por
 * interceptação de rede.
 */

const CUSTOMER_BY_ID = /\/customers\/[^/?]+$/;
const ADDRESSES = /\/customers\/[^/?]+\/addresses$/;

function customer() {
    return {
        id: 'c1',
        name: 'Maria Silva',
        email: 'maria@exemplo.com',
        phone: '11999998888',
        status: 'ACTIVE',
        createdAt: '2026-12-08T12:00:00Z',
        updatedAt: '2026-12-08T12:00:00Z',
        addresses: [],
    };
}

function address(id: string, street: string, isDefault: boolean) {
    return {
        id,
        street,
        number: '100',
        complement: null,
        district: 'Centro',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01001000',
        default: isDefault,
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

test.describe('Endereços — leitura pela equipe (US1)', () => {
    test('lista os endereços do cliente com o padrão destacado', async ({ page }) => {
        await page.route(ADDRESSES, (route) =>
            route.request().method() === 'GET'
                ? route.fulfill({
                      status: 200,
                      contentType: 'application/json',
                      body: JSON.stringify([address('a1', 'Rua A', true), address('a2', 'Rua B', false)]),
                  })
                : route.continue(),
        );
        await page.route(CUSTOMER_BY_ID, (route) =>
            route.request().method() === 'GET'
                ? route.fulfill({
                      status: 200,
                      contentType: 'application/json',
                      body: JSON.stringify(customer()),
                  })
                : route.continue(),
        );
        await seedSession(page, ['GERENTE']);

        await page.goto('/admin/clientes/c1');

        await expect(page.getByRole('heading', { name: 'Endereços de entrega' })).toBeVisible();
        await expect(page.getByText(/Rua A/)).toBeVisible();
        await expect(page.getByText(/Rua B/)).toBeVisible();
        await expect(page.getByText('(padrão)')).toBeVisible();
    });
});
