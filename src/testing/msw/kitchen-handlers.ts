import { http, HttpResponse, RequestHandler } from 'msw';
import { ApiProductionStatus, aKitchenPage, aKitchenTicketBody } from '../builders/kitchen-ticket.builder';

/**
 * Handlers MSW de comandas (feature 020). `base` é a URL base dos testes; os caminhos
 * espelham o contrato 006 (/kitchen/tickets).
 */

type TicketBody = Parameters<typeof aKitchenTicketBody>[0];

export function kitchenQueueOk(base: string, tickets: readonly TicketBody[]): RequestHandler {
    return http.get(`${base}/kitchen/tickets`, () =>
        HttpResponse.json(aKitchenPage(tickets.map((t) => aKitchenTicketBody(t))), { status: 200 }),
    );
}

export function kitchenQueueError(base: string, status = 503): RequestHandler {
    return http.get(`${base}/kitchen/tickets`, () =>
        HttpResponse.json(
            { errors: [{ code: 'kitchen.unavailable', message: 'Serviço indisponível.' }] },
            { status },
        ),
    );
}

export function startTicketOk(base: string, id: string, ticket?: TicketBody): RequestHandler {
    return http.post(`${base}/kitchen/tickets/${id}/start`, () =>
        HttpResponse.json(aKitchenTicketBody({ id, status: 'IN_PROGRESS', ...ticket }), { status: 200 }),
    );
}

export function readyTicketOk(base: string, id: string, ticket?: TicketBody): RequestHandler {
    return http.post(`${base}/kitchen/tickets/${id}/ready`, () =>
        HttpResponse.json(aKitchenTicketBody({ id, status: 'READY', ...ticket }), { status: 200 }),
    );
}

export function cancelTicketOk(base: string, id: string, ticket?: TicketBody): RequestHandler {
    return http.post(`${base}/kitchen/tickets/${id}/cancel`, () =>
        HttpResponse.json(aKitchenTicketBody({ id, status: 'CANCELLED', ...ticket }), { status: 200 }),
    );
}

export function ticketActionConflict(
    base: string,
    id: string,
    action: 'start' | 'ready' | 'cancel',
    code = 'kitchen.transition.invalid',
): RequestHandler {
    return http.post(`${base}/kitchen/tickets/${id}/${action}`, () =>
        HttpResponse.json({ errors: [{ code, message: 'Transição inválida.' }] }, { status: 409 }),
    );
}

export function openTicketOk(base: string, ticket?: TicketBody): RequestHandler {
    return http.post(`${base}/kitchen/tickets`, () =>
        HttpResponse.json(aKitchenTicketBody(ticket), { status: 201 }),
    );
}

export function openTicketDuplicate(base: string, code = 'kitchen.ticket.duplicate'): RequestHandler {
    return http.post(`${base}/kitchen/tickets`, () =>
        HttpResponse.json(
            { errors: [{ code, message: 'Este pedido já está na cozinha.' }] },
            { status: 409 },
        ),
    );
}

export function byOrderNotFound(base: string, orderId: string): RequestHandler {
    return http.get(`${base}/kitchen/tickets/by-order/${orderId}`, () =>
        HttpResponse.json(
            { errors: [{ code: 'kitchen.ticket.not_found', message: 'Sem comanda.' }] },
            { status: 404 },
        ),
    );
}

export const KITCHEN_STATUSES: readonly ApiProductionStatus[] = ['QUEUED', 'IN_PROGRESS', 'READY', 'CANCELLED'];
