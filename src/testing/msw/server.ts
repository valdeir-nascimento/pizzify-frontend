import { setupServer } from 'msw/node';
import { RequestHandler } from 'msw';

/**
 * Servidor MSW para testes (Node/Vitest). Intercepta requisições HTTP e permite
 * simular o backend de forma determinística (sucesso, validação, 401/403/5xx, timeout).
 *
 * Uso típico num spec:
 * ```ts
 * import { mswServer } from '@testing/msw';
 * beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' }));
 * afterEach(() => mswServer.resetHandlers());
 * afterAll(() => mswServer.close());
 * ```
 */
export const mswServer = setupServer();

/** Registra o ciclo de vida padrão do MSW num bloco de teste (Vitest globals). */
export function useMswServer(...handlers: RequestHandler[]): void {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as any));
    if (handlers.length > 0) {
        beforeEach(() => mswServer.use(...handlers));
    }
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());
}
