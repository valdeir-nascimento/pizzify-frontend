import { delay, http, HttpResponse, RequestHandler } from 'msw';

/**
 * Fábricas de handlers reutilizáveis que cobrem cada linha da tabela de tradução
 * status HTTP → Result (ver contracts/result-notification.contract.md).
 *
 * `base` é a URL base da API (ex.: 'http://localhost:8080'); `path` o caminho do recurso.
 */

export function okJson(base: string, path: string, body: object): RequestHandler {
    return http.get(`${base}${path}`, () => HttpResponse.json(body, { status: 200 }));
}

export function noContent(base: string, path: string): RequestHandler {
    return http.delete(`${base}${path}`, () => new HttpResponse(null, { status: 204 }));
}

export function validationError(
    base: string,
    path: string,
    errors: ReadonlyArray<{ code: string; message: string; field?: string }>,
): RequestHandler {
    return http.post(`${base}${path}`, () => HttpResponse.json({ errors }, { status: 400 }));
}

export function unauthorized(base: string, path: string): RequestHandler {
    return http.get(`${base}${path}`, () => new HttpResponse(null, { status: 401 }));
}

export function forbidden(base: string, path: string): RequestHandler {
    return http.get(`${base}${path}`, () => new HttpResponse(null, { status: 403 }));
}

export function serverError(base: string, path: string): RequestHandler {
    return http.get(`${base}${path}`, () => new HttpResponse(null, { status: 500 }));
}

/** Simula timeout atrasando além do limite esperado pelo gateway. */
export function slow(base: string, path: string, ms = 60_000): RequestHandler {
    return http.get(`${base}${path}`, async () => {
        await delay(ms);
        return HttpResponse.json({});
    });
}

export { http, HttpResponse, delay };
