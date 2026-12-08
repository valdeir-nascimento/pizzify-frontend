import { render, screen, fireEvent, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { SessionStore } from '@core/auth/session-store';
import { TestBed } from '@angular/core/testing';
import { mswServer, registerOk, registerDuplicate, loginOk } from '@testing/msw';
import { anAuthResponseBody, anAccountResponseBody } from '@testing/builders/auth.builder';
import { AuthGateway } from '../../../application/ports/auth.gateway';
import { LoginUseCase } from '../../../application/login/login.use-case';
import { RegisterUseCase } from '../../../application/register/register.use-case';
import { AuthHttpGateway } from '../../../infrastructure/auth-http.gateway';
import { SessionLauncher } from '../../session-launcher';
import { RegisterForm } from '../register-form';

const BASE = 'http://localhost:8080';

async function renderRegisterForm() {
    const view = await render(RegisterForm, {
        providers: [
            provideHttpClient(withFetch()),
            provideRouter([]),
            { provide: AuthGateway, useClass: AuthHttpGateway },
            LoginUseCase,
            RegisterUseCase,
            SessionLauncher,
        ],
    });
    TestBed.inject(ConfigStore).set({
        apiBaseUrl: BASE,
        environmentName: 'test',
        requestTimeoutMs: 1000,
        featureFlags: {},
    });
    return view;
}

function fillAndSubmit(email: string, password: string): void {
    fireEvent.input(screen.getByLabelText('E-mail'), { target: { value: email } });
    fireEvent.input(screen.getByLabelText('Senha'), { target: { value: password } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
}

describe('RegisterForm (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());

    it('registro válido entra autenticado (autologin como cliente)', async () => {
        mswServer.use(
            registerOk(BASE, anAccountResponseBody({ roles: ['CUSTOMER'] })),
            loginOk(BASE, anAuthResponseBody({ roles: ['CUSTOMER'] })),
        );
        await renderRegisterForm();

        fillAndSubmit('novo@exemplo.com', '12345678');

        await waitFor(() => expect(TestBed.inject(SessionStore).isAuthenticated()).toBe(true));
    });

    it('409 de duplicidade sinaliza o erro no campo de e-mail', async () => {
        mswServer.use(registerDuplicate(BASE));
        await renderRegisterForm();

        fillAndSubmit('existente@exemplo.com', '12345678');

        await waitFor(() => expect(screen.getByText('E-mail já em uso.')).toBeTruthy());
        expect(TestBed.inject(SessionStore).isAuthenticated()).toBe(false);
    });

    it('validação local barra senha fraca sem chamar a rede', async () => {
        // Sem handler: qualquer requisição faria o MSW falhar (onUnhandledRequest: 'error').
        await renderRegisterForm();

        fillAndSubmit('novo@exemplo.com', '123');

        await waitFor(() =>
            expect(screen.getByLabelText('Senha').getAttribute('aria-invalid')).toBe('true'),
        );
        expect(TestBed.inject(SessionStore).isAuthenticated()).toBe(false);
    });
});
