import { test, expect, Page } from '@playwright/test';

/**
 * Feature 025 — ficha técnica (T072): selecionar um produto sem ficha, adicionar um
 * insumo e salvar, por interceptação de rede.
 */

const PRODUCTS = /\/products(\?.*)?$/;
const STOCK_ITEMS = /\/stock-items(\?.*)?$/;
const RECIPE = /\/recipes\/[^/]+$/;

function page100<T>(content: T[]) {
    return { content, page: 0, size: 100, totalElements: content.length, totalPages: 1 };
}

function stockItemBody() {
    return {
        id: 'stk-1',
        name: 'Muçarela',
        unitOfMeasure: 'KILOGRAM',
        currentQuantity: 10,
        minimumQuantity: 5,
        belowMinimum: false,
        status: 'ACTIVE',
        createdAt: '2026-12-09T12:00:00Z',
        updatedAt: '2026-12-09T12:00:00Z',
    };
}

async function seedStaff(page: Page): Promise<void> {
    await page.goto('/acesso');
    await page.evaluate(() => {
        localStorage.setItem(
            'pizzify.session',
            JSON.stringify({ token: 't', principal: { subject: 'eq', roles: ['GERENTE'] } }),
        );
    });
}

test.describe('Estoque — ficha técnica', () => {
    test('produto sem ficha: adiciona insumo e salva', async ({ page }) => {
        await page.route(PRODUCTS, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(page100([{ id: 'prod-1', name: 'Margherita' }])),
            }),
        );
        await page.route(STOCK_ITEMS, (route) =>
            route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(page100([stockItemBody()])) }),
        );
        await page.route(RECIPE, (route) => {
            if (route.request().method() === 'PUT') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({ id: 'rec-1', productId: 'prod-1', items: [{ stockItemId: 'stk-1', quantityPerUnit: 0.2 }] }),
                });
            }
            // GET → produto sem ficha.
            return route.fulfill({
                status: 404,
                contentType: 'application/json',
                body: JSON.stringify({ errors: [{ code: 'inventory.recipe.not_found', message: 'Produto sem ficha técnica.' }] }),
            });
        });
        await seedStaff(page);

        await page.goto('/admin/estoque/fichas');
        await page.locator('.recipe__select').first().selectOption('prod-1');
        await expect(page.getByText('Este produto ainda não tem ficha definida.')).toBeVisible();

        await page.getByRole('button', { name: '+ Adicionar insumo' }).click();
        await page.locator('.recipe__line .recipe__select').last().selectOption('stk-1');
        await page.locator('.recipe__line input[type="number"]').fill('0.2');
        await page.getByRole('button', { name: 'Salvar ficha' }).click();
        await expect(page.getByText('Ficha técnica salva.')).toBeVisible();
    });
});
