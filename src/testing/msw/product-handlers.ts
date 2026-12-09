import { http, HttpResponse, RequestHandler } from 'msw';
import { aCategoryResponseBody, aProductResponseBody, aPage } from '../builders/product.builder';

/**
 * Handlers MSW do catálogo (feature 018). `base` é a URL base dos testes
 * (ex.: 'http://localhost:8080'); os caminhos espelham o contrato 004.
 */

type CategoryBody = Parameters<typeof aCategoryResponseBody>[0];
type ProductBody = Parameters<typeof aProductResponseBody>[0];

/* ----------------------------- Categorias ----------------------------- */

export function createCategoryOk(base: string, category?: CategoryBody): RequestHandler {
    return http.post(`${base}/categories`, () =>
        HttpResponse.json(aCategoryResponseBody(category), { status: 201 }),
    );
}

export function createCategoryDuplicate(base: string): RequestHandler {
    return http.post(`${base}/categories`, () =>
        HttpResponse.json(
            { errors: [{ code: 'category.name.duplicated', message: 'Já existe uma categoria com esse nome.', field: 'name' }] },
            { status: 409 },
        ),
    );
}

export function categoriesPage(base: string, categories: readonly CategoryBody[]): RequestHandler {
    return http.get(`${base}/categories`, () =>
        HttpResponse.json(aPage(categories.map((c) => aCategoryResponseBody(c))), { status: 200 }),
    );
}

export function updateCategoryOk(base: string, id: string, category?: CategoryBody): RequestHandler {
    return http.put(`${base}/categories/${id}`, () =>
        HttpResponse.json(aCategoryResponseBody({ id, ...category }), { status: 200 }),
    );
}

export function deactivateCategoryOk(base: string, id: string): RequestHandler {
    return http.post(`${base}/categories/${id}/deactivate`, () =>
        HttpResponse.json(aCategoryResponseBody({ id, status: 'INACTIVE' }), { status: 200 }),
    );
}

export function deactivateCategoryHasProducts(base: string, id: string): RequestHandler {
    return http.post(`${base}/categories/${id}/deactivate`, () =>
        HttpResponse.json(
            { errors: [{ code: 'category.has_products', message: 'Há produtos associados; reassocie-os antes.' }] },
            { status: 409 },
        ),
    );
}

export function reactivateCategoryOk(base: string, id: string): RequestHandler {
    return http.post(`${base}/categories/${id}/reactivate`, () =>
        HttpResponse.json(aCategoryResponseBody({ id, status: 'ACTIVE' }), { status: 200 }),
    );
}

/* ----------------------------- Produtos ----------------------------- */

export function createProductOk(base: string, product?: ProductBody): RequestHandler {
    return http.post(`${base}/products`, () =>
        HttpResponse.json(aProductResponseBody(product), { status: 201 }),
    );
}

export function createProductDuplicate(base: string): RequestHandler {
    return http.post(`${base}/products`, () =>
        HttpResponse.json(
            { errors: [{ code: 'product.name.duplicated', message: 'Já existe um produto com esse nome nesta categoria.' }] },
            { status: 409 },
        ),
    );
}

export function createProductInvalidCategory(base: string): RequestHandler {
    return http.post(`${base}/products`, () =>
        HttpResponse.json(
            { errors: [{ code: 'product.category.invalid', message: 'A categoria deve existir e estar ativa.', field: 'categoryId' }] },
            { status: 422 },
        ),
    );
}

export function createProductInvalidFields(base: string): RequestHandler {
    return http.post(`${base}/products`, () =>
        HttpResponse.json(
            {
                errors: [
                    { code: 'product.name.required', message: 'Nome é obrigatório.', field: 'name' },
                    { code: 'product.price.invalid', message: 'Preço deve ser maior que zero.', field: 'price' },
                ],
            },
            { status: 422 },
        ),
    );
}

export function productsPage(base: string, products: readonly ProductBody[]): RequestHandler {
    return http.get(`${base}/products`, () =>
        HttpResponse.json(aPage(products.map((p) => aProductResponseBody(p))), { status: 200 }),
    );
}

export function getProductOk(base: string, id: string, product?: ProductBody): RequestHandler {
    return http.get(`${base}/products/${id}`, () =>
        HttpResponse.json(aProductResponseBody({ id, ...product }), { status: 200 }),
    );
}

export function updateProductOk(base: string, id: string, product?: ProductBody): RequestHandler {
    return http.put(`${base}/products/${id}`, () =>
        HttpResponse.json(aProductResponseBody({ id, ...product }), { status: 200 }),
    );
}

export function deactivateProductOk(base: string, id: string): RequestHandler {
    return http.post(`${base}/products/${id}/deactivate`, () =>
        HttpResponse.json(aProductResponseBody({ id, availability: 'UNAVAILABLE' }), { status: 200 }),
    );
}

export function deactivateProductAlreadyUnavailable(base: string, id: string): RequestHandler {
    return http.post(`${base}/products/${id}/deactivate`, () =>
        HttpResponse.json(
            { errors: [{ code: 'product.already_unavailable', message: 'Produto já está indisponível.' }] },
            { status: 409 },
        ),
    );
}

export function reactivateProductOk(base: string, id: string): RequestHandler {
    return http.post(`${base}/products/${id}/reactivate`, () =>
        HttpResponse.json(aProductResponseBody({ id, availability: 'AVAILABLE' }), { status: 200 }),
    );
}
