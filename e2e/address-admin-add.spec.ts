import { test, expect, Page } from '@playwright/test';

/**
 * US2 — Equipe adiciona um endereço no detalhe do cliente. Lista stateful simulada por
 * interceptação de rede (o POST acrescenta à lista devolvida pelo GET seguinte).
 */

const CUSTOMER_BY_ID = /\/customers\/[^/?]+$/;
const ADDRESSES = /\/customers\/[^/?]+\/addresses$/;

interface AddressRow {
    id: string;
    street: string;
    number: string;
    complement: string | null;
    district: string;
    city: string;
    state: string;
    zipCode: string;
    default: boolean;
}

function row(id: string, street: string, isDefault: boolean): AddressRow {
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

async function seedSession(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate(() => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'equipe', roles: ['ATENDENTE'] } }),
        );
    });
}

test.describe('Endereços — adição pela equipe (US2)', () => {
    test('adiciona um endereço e ele passa a constar na lista', async ({ page }) => {
        const addresses: AddressRow[] = [row('a1', 'Rua A', true)];

        await page.route(ADDRESSES, async (route) => {
            const method = route.request().method();
            if (method === 'GET') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify(addresses),
                });
            }
            if (method === 'POST') {
                const body = route.request().postDataJSON() as Partial<AddressRow>;
                const created = row('a2', body.street ?? 'Rua Nova', false);
                addresses.push(created);
                return route.fulfill({
                    status: 201,
                    contentType: 'application/json',
                    body: JSON.stringify(created),
                });
            }
            return route.continue();
        });
        await page.route(CUSTOMER_BY_ID, (route) =>
            route.request().method() === 'GET'
                ? route.fulfill({
                      status: 200,
                      contentType: 'application/json',
                      body: JSON.stringify({
                          id: 'c1',
                          name: 'Maria Silva',
                          email: 'maria@exemplo.com',
                          phone: '11999998888',
                          status: 'ACTIVE',
                          createdAt: '2026-12-08T12:00:00Z',
                          updatedAt: '2026-12-08T12:00:00Z',
                          addresses: [],
                      }),
                  })
                : route.continue(),
        );
        await seedSession(page);

        await page.goto('/admin/clientes/c1');
        await page.getByRole('button', { name: 'Adicionar endereço' }).click();

        await page.getByLabel('Rua').fill('Rua Nova');
        await page.getByLabel('Número').fill('200');
        await page.getByLabel('Bairro').fill('Centro');
        await page.getByLabel('Cidade').fill('São Paulo');
        await page.getByLabel('UF').fill('SP');
        await page.getByLabel('CEP').fill('01001000');
        await page.getByRole('button', { name: 'Salvar' }).click();

        await expect(page.getByText('Endereço adicionado.')).toBeVisible();
        await expect(page.getByText(/Rua Nova/)).toBeVisible();
    });
});
