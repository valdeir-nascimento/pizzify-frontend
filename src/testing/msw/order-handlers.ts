import { http, HttpResponse, RequestHandler } from 'msw';
import {
    anOrderResponseBody,
    anOrderPage,
    aCustomerLookupBody,
    anAddressLookupBody,
    aProductLookupBody,
    aLookupPage,
} from '../builders/order.builder';

/**
 * Handlers MSW de pedidos (feature 019). `base` é a URL base dos testes; os caminhos
 * espelham o contrato 005 + as leituras de apoio (001/002/004).
 */

type OrderBody = Parameters<typeof anOrderResponseBody>[0];

/* ------------------------------- Pedidos ------------------------------- */

export function placeOrderOk(base: string, order?: OrderBody): RequestHandler {
    return http.post(`${base}/orders`, () => HttpResponse.json(anOrderResponseBody(order), { status: 201 }));
}

export function placeOrderValidation(base: string, errors: readonly { code: string; message: string; field?: string }[]): RequestHandler {
    return http.post(`${base}/orders`, () => HttpResponse.json({ errors }, { status: 422 }));
}

export function ordersPage(base: string, orders: readonly OrderBody[]): RequestHandler {
    return http.get(`${base}/orders`, () =>
        HttpResponse.json(anOrderPage(orders.map((o) => anOrderResponseBody(o))), { status: 200 }),
    );
}

export function getOrderOk(base: string, id: string, order?: OrderBody): RequestHandler {
    return http.get(`${base}/orders/${id}`, () =>
        HttpResponse.json(anOrderResponseBody({ id, ...order }), { status: 200 }),
    );
}

export function getOrderNotFound(base: string, id: string): RequestHandler {
    return http.get(`${base}/orders/${id}`, () =>
        HttpResponse.json({ errors: [{ code: 'order.not_found', message: 'Pedido não encontrado.' }] }, { status: 404 }),
    );
}

export function advanceOrderOk(base: string, id: string, order?: OrderBody): RequestHandler {
    return http.post(`${base}/orders/${id}/advance`, () =>
        HttpResponse.json(anOrderResponseBody({ id, ...order }), { status: 200 }),
    );
}

export function advanceOrderConflict(base: string, id: string, code = 'order.transition.invalid'): RequestHandler {
    return http.post(`${base}/orders/${id}/advance`, () =>
        HttpResponse.json({ errors: [{ code, message: 'Conflito.' }] }, { status: 409 }),
    );
}

export function cancelOrderOk(base: string, id: string, order?: OrderBody): RequestHandler {
    return http.post(`${base}/orders/${id}/cancel`, () =>
        HttpResponse.json(anOrderResponseBody({ id, status: 'CANCELLED', ...order }), { status: 200 }),
    );
}

export function cancelOrderConflict(base: string, id: string, code = 'order.cancel.not_allowed'): RequestHandler {
    return http.post(`${base}/orders/${id}/cancel`, () =>
        HttpResponse.json({ errors: [{ code, message: 'Conflito.' }] }, { status: 409 }),
    );
}

/* --------------------------- Leituras de apoio --------------------------- */

export function customersLookupOk(
    base: string,
    customers: readonly Parameters<typeof aCustomerLookupBody>[0][] = [{}],
): RequestHandler {
    return http.get(`${base}/customers`, () =>
        HttpResponse.json(aLookupPage(customers.map((c) => aCustomerLookupBody(c))), { status: 200 }),
    );
}

export function addressesLookupOk(
    base: string,
    customerId: string,
    addresses: readonly Parameters<typeof anAddressLookupBody>[0][] = [{}],
): RequestHandler {
    return http.get(`${base}/customers/${customerId}/addresses`, () =>
        HttpResponse.json(
            addresses.map((a) => anAddressLookupBody(a)),
            { status: 200 },
        ),
    );
}

export function productsLookupOk(
    base: string,
    products: readonly Parameters<typeof aProductLookupBody>[0][] = [{}],
): RequestHandler {
    return http.get(`${base}/products`, () =>
        HttpResponse.json(aLookupPage(products.map((p) => aProductLookupBody(p))), { status: 200 }),
    );
}
