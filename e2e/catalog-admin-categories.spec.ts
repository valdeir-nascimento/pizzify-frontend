import { test, expect, Page } from '@playwright/test';

/**
 * Feature 018 — gestão de categorias pela equipe. Lista stateful simulada por
 * interceptação (o POST acrescenta à lista do GET seguinte).
 */

const CATEGORIES = /\/categories(\?.*)?$/;
const CATEGORY_DEACTIVATE = /\/categories\/[^/?]+\/deactivate$/;

interface Row {
    id: string;
    name: string;
    status: 'ACTIVE' | 'INACTIVE';
}

function body(row: Row) {
    const now = '2026-12-08T12:00:00Z';
    return { ...row, createdAt: now, updatedAt: now };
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

test.describe('Cardápio — categorias (equipe)', () => {
    test('cria categoria e ela passa a constar na lista', async ({ page }) => {
        const rows: Row[] = [{ id: 'c1', name: 'Pizzas', status: 'ACTIVE' }];

        await page.route(CATEGORIES, async (route) => {
            const method = route.request().method();
            if (method === 'GET') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        content: rows.map(body),
                        page: 0,
                        size: 20,
                        totalElements: rows.length,
                        totalPages: 1,
                    }),
                });
            }
            const payload = route.request().postDataJSON() as { name: string };
            const created: Row = { id: 'c2', name: payload.name, status: 'ACTIVE' };
            rows.push(created);
            return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(body(created)) });
        });
        await seedSession(page);

        await page.goto('/admin/cardapio/categorias');
        await expect(page.getByText('Pizzas')).toBeVisible();

        await page.getByRole('button', { name: 'Nova categoria' }).click();
        await page.getByLabel('Nome').fill('Bebidas');
        await page.getByRole('button', { name: 'Salvar' }).click();

        await expect(page.getByText('Categoria criada.')).toBeVisible();
        await expect(page.getByText('Bebidas')).toBeVisible();
    });

    test('bloqueia desativar categoria com produtos associados', async ({ page }) => {
        await page.route(CATEGORY_DEACTIVATE, (route) =>
            route.fulfill({
                status: 409,
                contentType: 'application/json',
                body: JSON.stringify({
                    errors: [{ code: 'category.has_products', message: 'Há produtos associados; reassocie-os antes.' }],
                }),
            }),
        );
        await page.route(CATEGORIES, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    content: [body({ id: 'c1', name: 'Pizzas', status: 'ACTIVE' })],
                    page: 0,
                    size: 20,
                    totalElements: 1,
                    totalPages: 1,
                }),
            }),
        );
        await seedSession(page);

        await page.goto('/admin/cardapio/categorias');
        await page.getByRole('button', { name: 'Desativar' }).click();
        await expect(page.getByText('Há produtos associados; reassocie-os antes.')).toBeVisible();
    });
});
