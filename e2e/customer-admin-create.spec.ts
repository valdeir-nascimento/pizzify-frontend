import { test, expect, Page } from '@playwright/test';

/**
 * US2 — Equipe cadastra um novo cliente (dados + endereço mínimo) em /admin/clientes/novo.
 * No sucesso, volta para a lista. Backend simulado por interceptação de rede.
 */

const LIST_PATH = /\/customers(\?.*)?$/;

const CREATED = {
    id: 'c-new',
    name: 'João Souza',
    email: 'joao@exemplo.com',
    phone: '11988887777',
    status: 'ACTIVE',
    createdAt: '2026-12-08T12:00:00Z',
    updatedAt: '2026-12-08T12:00:00Z',
    addresses: [
        {
            id: 'addr-1',
            street: 'Rua B',
            number: '200',
            complement: null,
            district: 'Centro',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01001000',
            default: true,
        },
    ],
};

async function stubCreateAndList(page: Page): Promise<void> {
    await page.route(LIST_PATH, (route) => {
        const method = route.request().method();
        if (method === 'POST') {
            return route.fulfill({
                status: 201,
                contentType: 'application/json',
                body: JSON.stringify(CREATED),
            });
        }
        if (method === 'GET') {
            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    content: [CREATED],
                    page: 0,
                    size: 20,
                    totalElements: 1,
                    totalPages: 1,
                }),
            });
        }
        return route.continue();
    });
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

test.describe('Clientes — cadastro (US2)', () => {
    test('equipe cadastra um cliente e retorna à lista', async ({ page }) => {
        await stubCreateAndList(page);
        await seedSession(page, ['ATENDENTE']);

        await page.goto('/admin/clientes/novo');
        await expect(page.getByRole('heading', { name: 'Novo cliente' })).toBeVisible();

        await page.getByLabel('Nome').fill('João Souza');
        await page.getByLabel('E-mail').fill('joao@exemplo.com');
        await page.getByLabel('Telefone').fill('11988887777');
        await page.getByLabel('Rua').fill('Rua B');
        await page.getByLabel('Número').fill('200');
        await page.getByLabel('Bairro').fill('Centro');
        await page.getByLabel('Cidade').fill('São Paulo');
        await page.getByLabel('UF').fill('SP');
        await page.getByLabel('CEP').fill('01001000');

        await page.getByRole('button', { name: 'Cadastrar' }).click();

        await expect(page).toHaveURL(/\/admin\/clientes$/);
        await expect(page.getByText('joao@exemplo.com')).toBeVisible();
    });
});
