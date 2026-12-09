import { test, expect, Page } from '@playwright/test';

/**
 * Feature 018 — gestão de produtos pela equipe: criação, listagem e alternância
 * de disponibilidade (T040 + T044). A lista de produtos é stateful por
 * interceptação; as categorias ativas alimentam os selects.
 */

const CATEGORIES = /\/categories(\?.*)?$/;
const PRODUCTS = /\/products(\?.*)?$/;
const PRODUCT_DEACTIVATE = /\/products\/[^/?]+\/deactivate$/;
const PRODUCT_REACTIVATE = /\/products\/[^/?]+\/reactivate$/;

interface ProductRow {
    id: string;
    name: string;
    description: string | null;
    categoryId: string;
    price: number;
    availability: 'AVAILABLE' | 'UNAVAILABLE';
}

function productBody(row: ProductRow) {
    const now = '2026-12-08T12:00:00Z';
    return { ...row, createdAt: now, updatedAt: now };
}

function categoriesPage() {
    const now = '2026-12-08T12:00:00Z';
    return {
        content: [{ id: 'c1', name: 'Pizzas', status: 'ACTIVE', createdAt: now, updatedAt: now }],
        page: 0,
        size: 100,
        totalElements: 1,
        totalPages: 1,
    };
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

test.describe('Cardápio — produtos (equipe)', () => {
    test('cria produto e ele passa a constar na lista', async ({ page }) => {
        const rows: ProductRow[] = [
            { id: 'p1', name: 'Margherita', description: null, categoryId: 'c1', price: 39.9, availability: 'AVAILABLE' },
        ];

        await page.route(CATEGORIES, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categoriesPage()) }),
        );
        await page.route(PRODUCTS, async (route) => {
            if (route.request().method() === 'GET') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        content: rows.map(productBody),
                        page: 0,
                        size: 20,
                        totalElements: rows.length,
                        totalPages: 1,
                    }),
                });
            }
            const payload = route.request().postDataJSON() as { name: string; categoryId: string; price: string };
            const created: ProductRow = {
                id: 'p2',
                name: payload.name,
                description: null,
                categoryId: payload.categoryId,
                price: 49.9,
                availability: 'AVAILABLE',
            };
            rows.push(created);
            return route.fulfill({
                status: 201,
                contentType: 'application/json',
                body: JSON.stringify(productBody(created)),
            });
        });
        await seedSession(page);

        await page.goto('/admin/cardapio/novo');
        await page.getByLabel('Nome').fill('Calabresa');
        await page.getByLabel('Categoria').selectOption('c1');
        await page.getByLabel('Preço').fill('49,90');
        await page.getByRole('button', { name: 'Cadastrar' }).click();

        await expect(page).toHaveURL(/\/admin\/cardapio$/);
        await expect(page.getByText('Calabresa')).toBeVisible();
    });

    test('alterna disponibilidade do produto (desativar e reativar)', async ({ page }) => {
        let availability: 'AVAILABLE' | 'UNAVAILABLE' = 'AVAILABLE';

        await page.route(CATEGORIES, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(categoriesPage()) }),
        );
        await page.route(PRODUCT_DEACTIVATE, (route) => {
            availability = 'UNAVAILABLE';
            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(
                    productBody({ id: 'p1', name: 'Margherita', description: null, categoryId: 'c1', price: 39.9, availability }),
                ),
            });
        });
        await page.route(PRODUCT_REACTIVATE, (route) => {
            availability = 'AVAILABLE';
            return route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(
                    productBody({ id: 'p1', name: 'Margherita', description: null, categoryId: 'c1', price: 39.9, availability }),
                ),
            });
        });
        await page.route(PRODUCTS, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    content: [
                        productBody({ id: 'p1', name: 'Margherita', description: null, categoryId: 'c1', price: 39.9, availability }),
                    ],
                    page: 0,
                    size: 20,
                    totalElements: 1,
                    totalPages: 1,
                }),
            }),
        );
        await seedSession(page);

        await page.goto('/admin/cardapio');
        await expect(page.getByText('Margherita')).toBeVisible();

        await page.getByRole('button', { name: 'Tornar indisponível' }).click();
        await expect(page.getByRole('button', { name: 'Tornar disponível' })).toBeVisible();

        await page.getByRole('button', { name: 'Tornar disponível' }).click();
        await expect(page.getByRole('button', { name: 'Tornar indisponível' })).toBeVisible();
    });
});
