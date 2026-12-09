import { test, expect, Page } from '@playwright/test';

/**
 * US4 — Autosserviço "minha conta" (cliente) em /minha-conta: sem vínculo local, completa o
 * cadastro (e-mail de login pré-preenchido) e passa a ver/editar os próprios dados.
 * Backend simulado por interceptação de rede.
 */

const LIST_PATH = /\/customers(\?.*)?$/;
const BY_ID_PATH = /\/customers\/[^/?]+(\?.*)?$/;
const SUBJECT = 'cliente@x.com';

function customer(name: string) {
    return {
        id: 'c-self',
        name,
        email: SUBJECT,
        phone: '11999998888',
        status: 'ACTIVE',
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

async function seedSession(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate((subject) => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject, roles: ['CLIENTE'] } }),
        );
    }, SUBJECT);
}

test.describe('Minha conta (US4)', () => {
    test('cliente sem vínculo cria o cadastro e passa a ver/editar', async ({ page }) => {
        await page.route(LIST_PATH, (route) =>
            route.request().method() === 'POST'
                ? route.fulfill({
                      status: 201,
                      contentType: 'application/json',
                      body: JSON.stringify(customer('Cliente Fulano')),
                  })
                : route.continue(),
        );
        await page.route(BY_ID_PATH, (route) =>
            route.request().method() === 'PUT'
                ? route.fulfill({
                      status: 200,
                      contentType: 'application/json',
                      body: JSON.stringify(customer('Cliente Fulano Jr')),
                  })
                : route.continue(),
        );
        await seedSession(page);

        await page.goto('/minha-conta');
        await expect(page.getByRole('heading', { name: 'Complete seu cadastro' })).toBeVisible();
        await expect(page.getByLabel('E-mail')).toHaveValue(SUBJECT);

        await page.getByLabel('Nome').fill('Cliente Fulano');
        await page.getByLabel('Telefone').fill('11999998888');
        await page.getByLabel('Rua').fill('Rua A');
        await page.getByLabel('Número').fill('100');
        await page.getByLabel('Bairro').fill('Centro');
        await page.getByLabel('Cidade').fill('São Paulo');
        await page.getByLabel('UF').fill('SP');
        await page.getByLabel('CEP').fill('01001000');
        await page.getByRole('button', { name: 'Criar cadastro' }).click();

        await expect(page.getByText('Cadastro criado.')).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible();

        // Agora em modo "ver": edita o próprio nome.
        await page.getByLabel('Nome').fill('Cliente Fulano Jr');
        await page.getByRole('button', { name: 'Salvar' }).click();
        await expect(page.getByText('Dados atualizados.')).toBeVisible();
    });
});
