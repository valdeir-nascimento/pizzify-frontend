import { http, HttpResponse, RequestHandler } from 'msw';
import {
    aLowStockBody,
    aMovementBody,
    aMovementPage,
    aProductLookupPage,
    aRecipeBody,
    aStockItemBody,
    aStockItemPage,
    anOrderConsumptionBody,
} from '../builders/inventory.builder';

/**
 * Handlers MSW do estoque (feature 025). `base` é a URL base dos testes; os caminhos
 * espelham o contrato 011 (/stock-items, /recipes, /order-consumptions).
 */

type ItemBody = Parameters<typeof aStockItemBody>[0];
type LowBody = Parameters<typeof aLowStockBody>[0];
type MovementBody = Parameters<typeof aMovementBody>[0];

function errorBody(code: string, message: string) {
    return { errors: [{ code, message }] };
}

export function listStockItemsOk(base: string, items: readonly ItemBody[]): RequestHandler {
    return http.get(`${base}/stock-items`, () =>
        HttpResponse.json(aStockItemPage(items.map((i) => aStockItemBody(i))), { status: 200 }),
    );
}

export function getStockItemOk(base: string, item?: ItemBody): RequestHandler {
    const body = aStockItemBody(item);
    return http.get(`${base}/stock-items/${body.id}`, () => HttpResponse.json(body, { status: 200 }));
}

export function createStockItemOk(base: string, item?: ItemBody): RequestHandler {
    return http.post(`${base}/stock-items`, () =>
        HttpResponse.json(aStockItemBody({ currentQuantity: 0, ...item }), { status: 201 }),
    );
}

export function createStockItemDuplicate(base: string): RequestHandler {
    return http.post(`${base}/stock-items`, () =>
        HttpResponse.json(errorBody('inventory.item.name.duplicate', 'Já existe um insumo com esse nome.'), {
            status: 409,
        }),
    );
}

export function updateStockItemOk(base: string, id: string, item?: ItemBody): RequestHandler {
    return http.put(`${base}/stock-items/${id}`, () =>
        HttpResponse.json(aStockItemBody({ id, ...item }), { status: 200 }),
    );
}

export function setStatusOk(base: string, id: string, action: 'activate' | 'deactivate', item?: ItemBody): RequestHandler {
    const status = action === 'activate' ? 'ACTIVE' : 'INACTIVE';
    return http.post(`${base}/stock-items/${id}/${action}`, () =>
        HttpResponse.json(aStockItemBody({ id, status, ...item }), { status: 200 }),
    );
}

export function registerMovementOk(base: string, id: string, movement?: MovementBody): RequestHandler {
    return http.post(`${base}/stock-items/${id}/movements`, () =>
        HttpResponse.json(aMovementBody({ stockItemId: id, ...movement }), { status: 201 }),
    );
}

export function registerMovementInsufficient(base: string, id: string): RequestHandler {
    return http.post(`${base}/stock-items/${id}/movements`, () =>
        HttpResponse.json(errorBody('inventory.stock.insufficient', 'Saldo insuficiente para esta saída.'), {
            status: 422,
        }),
    );
}

export function adjustStockOk(base: string, id: string, movement?: MovementBody): RequestHandler {
    return http.post(`${base}/stock-items/${id}/adjust`, () =>
        HttpResponse.json(aMovementBody({ stockItemId: id, type: 'ADJUSTMENT', ...movement }), { status: 201 }),
    );
}

export function listMovementsOk(base: string, id: string, movements: readonly MovementBody[]): RequestHandler {
    return http.get(`${base}/stock-items/${id}/movements`, () =>
        HttpResponse.json(aMovementPage(movements.map((m) => aMovementBody({ stockItemId: id, ...m }))), {
            status: 200,
        }),
    );
}

export function lowStockOk(base: string, items: readonly LowBody[]): RequestHandler {
    return http.get(`${base}/stock-items/low-stock`, () =>
        HttpResponse.json(items.map((i) => aLowStockBody(i)), { status: 200 }),
    );
}

export function defineRecipeOk(base: string, productId: string, recipe?: Parameters<typeof aRecipeBody>[0]): RequestHandler {
    return http.put(`${base}/recipes/${productId}`, () =>
        HttpResponse.json(aRecipeBody({ productId, ...recipe }), { status: 200 }),
    );
}

export function defineRecipeInvalid(base: string, productId: string): RequestHandler {
    return http.put(`${base}/recipes/${productId}`, () =>
        HttpResponse.json(errorBody('inventory.recipe.item.invalid', 'Linha da ficha inválida.'), { status: 422 }),
    );
}

export function getRecipeOk(base: string, productId: string, recipe?: Parameters<typeof aRecipeBody>[0]): RequestHandler {
    return http.get(`${base}/recipes/${productId}`, () =>
        HttpResponse.json(aRecipeBody({ productId, ...recipe }), { status: 200 }),
    );
}

export function getRecipeNotFound(base: string, productId: string): RequestHandler {
    return http.get(`${base}/recipes/${productId}`, () =>
        HttpResponse.json(errorBody('inventory.recipe.not_found', 'Produto sem ficha técnica.'), { status: 404 }),
    );
}

export function inventoryProductsLookupOk(
    base: string,
    products: readonly { id: string; name: string }[] = [{ id: 'prod-1', name: 'Margherita' }],
): RequestHandler {
    return http.get(`${base}/products`, () => HttpResponse.json(aProductLookupPage(products), { status: 200 }));
}

export function registerConsumptionOk(base: string, consumption?: Parameters<typeof anOrderConsumptionBody>[0]): RequestHandler {
    return http.post(`${base}/order-consumptions`, () =>
        HttpResponse.json(anOrderConsumptionBody(consumption), { status: 201 }),
    );
}

export function registerConsumptionDuplicate(base: string): RequestHandler {
    return http.post(`${base}/order-consumptions`, () =>
        HttpResponse.json(
            errorBody('inventory.consumption.already_exists', 'Este pedido já teve a baixa de estoque registrada.'),
            { status: 409 },
        ),
    );
}

export function getConsumptionByOrderOk(base: string, orderId: string, consumption?: Parameters<typeof anOrderConsumptionBody>[0]): RequestHandler {
    return http.get(`${base}/order-consumptions/by-order/${orderId}`, () =>
        HttpResponse.json(anOrderConsumptionBody({ orderId, ...consumption }), { status: 200 }),
    );
}

export function getConsumptionByOrderNotFound(base: string, orderId: string): RequestHandler {
    return http.get(`${base}/order-consumptions/by-order/${orderId}`, () =>
        HttpResponse.json(errorBody('inventory.consumption.not_found', 'Pedido sem baixa registrada.'), { status: 404 }),
    );
}
