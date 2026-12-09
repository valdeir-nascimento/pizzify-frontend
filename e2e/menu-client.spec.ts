import { test, expect } from '@playwright/test';

/**
 * Feature 018 — vitrine do cardápio para o cliente (T048). Rota pública
 * /cardapio: agrupa produtos disponíveis por categoria ativa. O caso vazio
 * exibe a mensagem de "nenhum item disponível".
 */

const CATEGORIES = /\/categories(\?.*)?$/;
const PRODUCTS = /\/products(\?.*)?$/;

function now() {
    return '2026-12-08T12:00:00Z';
}

test.describe('Cardápio — vitrine do cliente', () => {
    test('exibe seções por categoria com os produtos disponíveis', async ({ page }) => {
        await page.route(CATEGORIES, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    content: [
                        { id: 'c1', name: 'Pizzas', status: 'ACTIVE', createdAt: now(), updatedAt: now() },
                        { id: 'c2', name: 'Bebidas', status: 'ACTIVE', createdAt: now(), updatedAt: now() },
                    ],
                    page: 0,
                    size: 100,
                    totalElements: 2,
                    totalPages: 1,
                }),
            }),
        );
        await page.route(PRODUCTS, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    content: [
                        {
                            id: 'p1',
                            name: 'Margherita',
                            description: 'Molho, mussarela e manjericão',
                            categoryId: 'c1',
                            price: 39.9,
                            availability: 'AVAILABLE',
                            createdAt: now(),
                            updatedAt: now(),
                        },
                        {
                            id: 'p2',
                            name: 'Refrigerante',
                            description: null,
                            categoryId: 'c2',
                            price: 8,
                            availability: 'AVAILABLE',
                            createdAt: now(),
                            updatedAt: now(),
                        },
                    ],
                    page: 0,
                    size: 100,
                    totalElements: 2,
                    totalPages: 1,
                }),
            }),
        );

        await page.goto('/cardapio');

        await expect(page.getByRole('heading', { name: 'Pizzas' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Bebidas' })).toBeVisible();
        await expect(page.getByText('Margherita')).toBeVisible();
        await expect(page.getByText('Molho, mussarela e manjericão')).toBeVisible();
        await expect(page.getByText('Refrigerante')).toBeVisible();
        await expect(page.getByText('R$ 39,90')).toBeVisible();
    });

    test('mostra estado vazio quando não há produtos disponíveis', async ({ page }) => {
        await page.route(CATEGORIES, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ content: [], page: 0, size: 100, totalElements: 0, totalPages: 0 }),
            }),
        );
        await page.route(PRODUCTS, (route) =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ content: [], page: 0, size: 100, totalElements: 0, totalPages: 0 }),
            }),
        );

        await page.goto('/cardapio');

        await expect(page.getByText('Nenhum item disponível no momento.')).toBeVisible();
    });
});
