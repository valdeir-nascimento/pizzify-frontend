import { render, screen, fireEvent, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { SessionStore } from '@core/auth/session-store';
import { TestBed } from '@angular/core/testing';
import { mswServer, loginOk, loginInvalid } from '@testing/msw';
import { anAuthResponseBody } from '@testing/builders/auth.builder';
import { AuthGateway } from '../../../application/ports/auth.gateway';
import { LoginUseCase } from '../../../application/login/login.use-case';
import { RegisterUseCase } from '../../../application/register/register.use-case';
import { AuthHttpGateway } from '../../../infrastructure/auth-http.gateway';
import { SessionLauncher } from '../../session-launcher';
import { LoginForm } from '../login-form';

const BASE = 'http://localhost:8080';

async function renderLoginForm() {
    const view = await render(LoginForm, {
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

describe('LoginForm (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => {
        mswServer.resetHandlers();
        localStorage.clear();
    });
    afterAll(() => mswServer.close());

    it('login válido estabelece a sessão', async () => {
        mswServer.use(loginOk(BASE, anAuthResponseBody({ roles: ['CUSTOMER'] })));
        await renderLoginForm();

        fireEvent.input(screen.getByLabelText('E-mail'), {
            target: { value: 'cliente@exemplo.com' },
        });
        fireEvent.input(screen.getByLabelText('Senha'), { target: { value: '12345678' } });
        fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

        await waitFor(() => expect(TestBed.inject(SessionStore).isAuthenticated()).toBe(true));
    });

    it('401 mostra a mensagem genérica única', async () => {
        mswServer.use(loginInvalid(BASE));
        await renderLoginForm();

        fireEvent.input(screen.getByLabelText('E-mail'), {
            target: { value: 'cliente@exemplo.com' },
        });
        fireEvent.input(screen.getByLabelText('Senha'), { target: { value: '12345678' } });
        fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

        await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Credencial inválida'));
        expect(TestBed.inject(SessionStore).isAuthenticated()).toBe(false);
    });

    it('validação local barra o envio (e-mail inválido) sem chamar a rede', async () => {
        // Sem handler registrado: se houver requisição, o MSW falha (onUnhandledRequest: 'error').
        await renderLoginForm();

        fireEvent.input(screen.getByLabelText('E-mail'), { target: { value: 'invalido' } });
        fireEvent.input(screen.getByLabelText('Senha'), { target: { value: '12345678' } });
        fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

        await waitFor(() =>
            expect(screen.getByText('Informe um e-mail válido.')).toBeTruthy(),
        );
        expect(TestBed.inject(SessionStore).isAuthenticated()).toBe(false);
    });
});
