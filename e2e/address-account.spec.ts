import { test, expect, Page } from '@playwright/test';

/**
 * US4 — Cliente gerencia os próprios endereços em /minha-conta (modo ver). Vínculo local
 * conta↔cliente semeado no localStorage; backend simulado por interceptação de rede.
 */

const CUSTOMER_BY_ID = /\/customers\/[^/?]+$/;
const ADDRESSES = /\/customers\/[^/?]+\/addresses$/;
const SUBJECT = 'cliente@x.com';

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

async function seed(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate((subject) => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject, roles: ['CLIENTE'] } }),
        );
        localStorage.setItem('pizzify.customer-link', JSON.stringify({ [subject]: 'c-self' }));
    }, SUBJECT);
}

test.describe('Endereços — autosserviço do cliente (US4)', () => {
    test('cliente vê e adiciona os próprios endereços', async ({ page }) => {
        const addresses: AddressRow[] = [row('a1', 'Rua A', true)];

        await page.route(ADDRESSES, (route) => {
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
                          id: 'c-self',
                          name: 'Cliente Fulano',
                          email: SUBJECT,
                          phone: '11999998888',
                          status: 'ACTIVE',
                          createdAt: '2026-12-08T12:00:00Z',
                          updatedAt: '2026-12-08T12:00:00Z',
                          addresses: [],
                      }),
                  })
                : route.continue(),
        );
        await seed(page);

        await page.goto('/minha-conta');
        await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Endereços de entrega' })).toBeVisible();
        await expect(page.getByText(/Rua A/)).toBeVisible();

        const manager = page.locator('section.addresses');
        await manager.getByRole('button', { name: 'Adicionar endereço' }).click();
        await page.getByLabel('Rua').fill('Rua Nova');
        await page.getByLabel('Número').fill('200');
        await page.getByLabel('Bairro').fill('Centro');
        await page.getByLabel('Cidade').fill('São Paulo');
        await page.getByLabel('UF').fill('SP');
        await page.getByLabel('CEP').fill('01001000');
        // "Salvar" também existe no formulário de perfil; restringe ao gerenciador.
        await manager.getByRole('button', { name: 'Salvar' }).click();

        await expect(page.getByText('Endereço adicionado.')).toBeVisible();
        await expect(page.getByText(/Rua Nova/)).toBeVisible();
    });
});
