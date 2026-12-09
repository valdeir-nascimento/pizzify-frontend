import { test, expect, Page } from '@playwright/test';

/**
 * Feature 017 — autopreenchimento por CEP no detalhe do cliente (equipe).
 * A consulta de CEP é interceptada; o cadastro manual da 016 permanece disponível em toda falha.
 */

const CUSTOMER_BY_ID = /\/customers\/[^/?]+$/;
const ADDRESSES = /\/customers\/[^/?]+\/addresses$/;
const CEP_LOOKUP = /\/cep\/[^/?]+$/;

async function seedSession(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate(() => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'equipe', roles: ['ATENDENTE'] } }),
        );
    });
}

async function stubCustomer(page: Page): Promise<void> {
    await page.route(ADDRESSES, (route) =>
        route.request().method() === 'GET'
            ? route.fulfill({
                  status: 200,
                  contentType: 'application/json',
                  body: JSON.stringify([
                      {
                          id: 'a1',
                          street: 'Rua A',
                          number: '100',
                          complement: null,
                          district: 'Centro',
                          city: 'São Paulo',
                          state: 'SP',
                          zipCode: '01001000',
                          default: true,
                      },
                  ]),
              })
            : route.continue(),
    );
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
}

async function openAddForm(page: Page) {
    await page.goto('/admin/clientes/c1');
    await page.getByRole('button', { name: 'Adicionar endereço' }).click();
    return page.locator('section.addresses');
}

test.describe('Autopreenchimento por CEP (feature 017)', () => {
    test('CEP válido preenche logradouro/bairro/cidade/UF e deixa número/complemento vazios', async ({
        page,
    }) => {
        await stubCustomer(page);
        await page.route(CEP_LOOKUP, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    cep: '01001000',
                    street: 'Praça da Sé',
                    district: 'Sé',
                    city: 'São Paulo',
                    state: 'SP',
                }),
            }),
        );
        await seedSession(page);
        const section = await openAddForm(page);

        await section.getByLabel('CEP').fill('01001-000');
        await section.getByRole('button', { name: 'Buscar CEP' }).click();

        await expect(section.getByLabel('Rua')).toHaveValue('Praça da Sé');
        await expect(section.getByLabel('Bairro')).toHaveValue('Sé');
        await expect(section.getByLabel('Cidade')).toHaveValue('São Paulo');
        await expect(section.getByLabel('UF')).toHaveValue('SP');
        await expect(section.getByLabel('Número')).toHaveValue('');
        await expect(section.getByLabel('Complemento')).toHaveValue('');
    });

    test('CEP não encontrado (404) avisa e permite preencher manualmente', async ({ page }) => {
        await stubCustomer(page);
        await page.route(CEP_LOOKUP, (route) =>
            route.fulfill({
                status: 404,
                contentType: 'application/json',
                body: JSON.stringify({ errors: [{ code: 'cep.not_found', message: 'CEP não encontrado.' }] }),
            }),
        );
        await seedSession(page);
        const section = await openAddForm(page);

        await section.getByLabel('CEP').fill('99999999');
        await section.getByRole('button', { name: 'Buscar CEP' }).click();

        await expect(section.getByText('CEP não encontrado.')).toBeVisible();
        await section.getByLabel('Rua').fill('Rua Manual');
        await expect(section.getByLabel('Rua')).toHaveValue('Rua Manual');
    });

    test('fonte indisponível (503) avisa e preserva os campos já digitados', async ({ page }) => {
        await stubCustomer(page);
        await page.route(CEP_LOOKUP, (route) =>
            route.fulfill({
                status: 503,
                contentType: 'application/json',
                body: JSON.stringify({
                    errors: [{ code: 'cep.lookup_unavailable', message: 'Indisponível.' }],
                }),
            }),
        );
        await seedSession(page);
        const section = await openAddForm(page);

        await section.getByLabel('Número').fill('200');
        await section.getByLabel('CEP').fill('01001000');
        await section.getByRole('button', { name: 'Buscar CEP' }).click();

        await expect(
            section.getByText('Preenchimento automático indisponível. Preencha manualmente.'),
        ).toBeVisible();
        await expect(section.getByLabel('Número')).toHaveValue('200');
    });
});
