import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ConfigStore } from '@core/config/config-store';
import { HttpGateway } from '../http-gateway';
import {
    forbidden,
    mswServer,
    okJson,
    serverError,
    slow,
    unauthorized,
    validationError,
} from '@testing/msw';

const BASE = 'http://localhost:8080';

interface ExampleDto {
    id: string;
    name: string;
    active: boolean;
}

describe('HttpGateway (MSW)', () => {
    let gateway: HttpGateway;

    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as any));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(withFetch()), HttpGateway],
        });
        const config = TestBed.inject(ConfigStore);
        config.set({
            apiBaseUrl: BASE,
            environmentName: 'test',
            requestTimeoutMs: 100,
            featureFlags: {},
        });
        gateway = TestBed.inject(HttpGateway);
    });

    it('sucesso (2xx) → Result.success com o corpo', async () => {
        mswServer.use(okJson(BASE, '/examples/1', { id: '1', name: 'Teste', active: true }));

        const result = await gateway.get<ExampleDto>('/examples/1');

        expect(result.isSuccess()).toBe(true);
        expect(result.value().name).toBe('Teste');
    });

    it('validação (400 multi-erro) → failure com erros por campo', async () => {
        mswServer.use(
            validationError(BASE, '/examples', [
                { code: 'example.name.invalid', message: 'Nome inválido.', field: 'name' },
                { code: 'example.id.required', message: 'Id obrigatório.', field: 'id' },
            ]),
        );

        const result = await gateway.post<ExampleDto>('/examples', { name: 'x' });

        expect(result.isFailure()).toBe(true);
        const notification = result.notification();
        expect(notification.errors.length).toBe(2);
        expect(notification.byField('name')[0].code).toBe('example.name.invalid');
    });

    it('401 → failure auth.unauthenticated', async () => {
        mswServer.use(unauthorized(BASE, '/examples/1'));

        const result = await gateway.get<ExampleDto>('/examples/1');

        expect(result.isFailure()).toBe(true);
        expect(result.notification().codes()).toContain('auth.unauthenticated');
    });

    it('403 → failure auth.forbidden', async () => {
        mswServer.use(forbidden(BASE, '/examples/1'));

        const result = await gateway.get<ExampleDto>('/examples/1');

        expect(result.notification().codes()).toContain('auth.forbidden');
    });

    it('5xx → failure server.error', async () => {
        mswServer.use(serverError(BASE, '/examples/1'));

        const result = await gateway.get<ExampleDto>('/examples/1');

        expect(result.notification().codes()).toContain('server.error');
    });

    it('timeout → failure network.unavailable', async () => {
        mswServer.use(slow(BASE, '/examples/1', 3000));

        const result = await gateway.get<ExampleDto>('/examples/1');

        expect(result.isFailure()).toBe(true);
        expect(result.notification().codes()).toContain('network.unavailable');
    });
});
