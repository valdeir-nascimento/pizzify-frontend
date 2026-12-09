import { test, expect, Page } from '@playwright/test';

/**
 * US3 — Equipe edita, remove e define o padrão no detalhe do cliente; a remoção do único endereço
 * fica indisponível. Lista stateful simulada por interceptação de rede.
 */

const CUSTOMER_BY_ID = /\/customers\/[^/?]+$/;
const ADDRESSES = /\/customers\/[^/?]+\/addresses$/;
const ADDRESS_BY_ID = /\/customers\/[^/?]+\/addresses\/[^/?]+$/;
const ADDRESS_DEFAULT = /\/customers\/[^/?]+\/addresses\/[^/?]+\/default$/;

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

function idFrom(url: string): string {
    return url.replace(/\/default$/, '').split('/').pop() ?? '';
}

async function seedSession(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate(() => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'equipe', roles: ['GERENTE'] } }),
        );
    });
}

async function setup(page: Page, addresses: AddressRow[]): Promise<void> {
    await page.route(ADDRESS_DEFAULT, (route) => {
        const id = idFrom(route.request().url());
        addresses.forEach((a) => (a.default = a.id === id));
        const target = addresses.find((a) => a.id === id)!;
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(target) });
    });
    await page.route(ADDRESS_BY_ID, (route) => {
        const method = route.request().method();
        const id = idFrom(route.request().url());
        if (method === 'PUT') {
            const body = route.request().postDataJSON() as Partial<AddressRow>;
            const target = addresses.find((a) => a.id === id)!;
            target.street = body.street ?? target.street;
            return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(target) });
        }
        if (method === 'DELETE') {
            const index = addresses.findIndex((a) => a.id === id);
            if (index >= 0) {
                addresses.splice(index, 1);
            }
            return route.fulfill({ status: 204 });
        }
        return route.continue();
    });
    await page.route(ADDRESSES, (route) =>
        route.request().method() === 'GET'
            ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(addresses) })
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
    await seedSession(page);
}

test.describe('Endereços — edição/remoção/padrão pela equipe (US3)', () => {
    test('edita um endereço e avisa', async ({ page }) => {
        await setup(page, [row('a1', 'Rua A', true)]);
        await page.goto('/admin/clientes/c1');

        // "Editar" existe também no detalhe do cliente; restringe ao gerenciador de endereços.
        await page.locator('section.addresses').getByRole('button', { name: 'Editar' }).click();
        await page.getByLabel('Rua').fill('Rua Alterada');
        await page.locator('section.addresses').getByRole('button', { name: 'Salvar' }).click();

        await expect(page.getByText('Endereço atualizado.')).toBeVisible();
        await expect(page.getByText(/Rua Alterada/)).toBeVisible();
    });

    test('define outro endereço como padrão', async ({ page }) => {
        await setup(page, [row('a1', 'Rua A', true), row('a2', 'Rua B', false)]);
        await page.goto('/admin/clientes/c1');

        await page.getByRole('button', { name: 'Definir como padrão' }).click();

        await expect(page.getByText('Endereço padrão atualizado.')).toBeVisible();
    });

    test('remove um endereço quando há mais de um', async ({ page }) => {
        await setup(page, [row('a1', 'Rua A', true), row('a2', 'Rua B', false)]);
        await page.goto('/admin/clientes/c1');

        await page.getByRole('button', { name: 'Remover' }).nth(1).click();

        await expect(page.getByText('Endereço removido.')).toBeVisible();
        await expect(page.getByText(/Rua B/)).toBeHidden();
    });

    test('desabilita a remoção do único endereço', async ({ page }) => {
        await setup(page, [row('a1', 'Rua A', true)]);
        await page.goto('/admin/clientes/c1');

        await expect(page.getByRole('button', { name: 'Remover' })).toBeDisabled();
    });
});
