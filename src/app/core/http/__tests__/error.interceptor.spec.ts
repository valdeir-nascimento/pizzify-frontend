import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { SessionStore } from '@core/auth/session-store';
import { Role } from '@core/auth/role';
import { mswServer, unauthorized, forbidden } from '@testing/msw';
import { publicRequest } from '../http-context';
import { errorInterceptor } from '../error.interceptor';

const BASE = 'http://localhost:8080';

describe('errorInterceptor', () => {
    let http: HttpClient;
    let session: SessionStore;
    let router: Router;

    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(withFetch(), withInterceptors([errorInterceptor])),
                provideRouter([]),
            ],
        });
        http = TestBed.inject(HttpClient);
        session = TestBed.inject(SessionStore);
        router = TestBed.inject(Router);
    });

    async function expectError(request: Promise<unknown>): Promise<void> {
        await request.then(
            () => expect.fail('deveria ter falhado'),
            () => undefined,
        );
    }

    it('401 em rota protegida: limpa a sessão e navega ao acesso com returnUrl', async () => {
        session.start('tok', { subject: 'u', roles: [Role.ADMINISTRADOR] });
        const navigate = vi.spyOn(router, 'navigate');
        mswServer.use(unauthorized(BASE, '/protegido'));

        await expectError(firstValueFrom(http.get(`${BASE}/protegido`)));

        expect(session.isAuthenticated()).toBe(false);
        expect(navigate).toHaveBeenCalledWith(['/acesso'], expect.anything());
    });

    it('401 em requisição pública: não limpa a sessão nem navega', async () => {
        session.start('tok', { subject: 'u', roles: [Role.CLIENTE] });
        const navigate = vi.spyOn(router, 'navigate');
        mswServer.use(unauthorized(BASE, '/auth/login'));

        await expectError(
            firstValueFrom(http.get(`${BASE}/auth/login`, { context: publicRequest() })),
        );

        expect(session.isAuthenticated()).toBe(true);
        expect(navigate).not.toHaveBeenCalled();
    });

    it('403: navega ao não autorizado sem encerrar a sessão', async () => {
        session.start('tok', { subject: 'u', roles: [Role.CLIENTE] });
        const navigate = vi.spyOn(router, 'navigate');
        mswServer.use(forbidden(BASE, '/admin-only'));

        await expectError(firstValueFrom(http.get(`${BASE}/admin-only`)));

        expect(session.isAuthenticated()).toBe(true);
        expect(navigate).toHaveBeenCalledWith(['/nao-autorizado']);
    });
});
