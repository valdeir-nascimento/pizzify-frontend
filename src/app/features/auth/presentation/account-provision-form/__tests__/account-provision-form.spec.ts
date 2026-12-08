import { render, screen, fireEvent, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { TestBed } from '@angular/core/testing';
import { mswServer, provisionOk, provisionDuplicate } from '@testing/msw';
import { anAccountResponseBody } from '@testing/builders/auth.builder';
import { AccountsGateway } from '../../../application/ports/accounts.gateway';
import { AccountsHttpGateway } from '../../../infrastructure/accounts-http.gateway';
import { ProvisionAccountUseCase } from '../../../application/provision-account/provision-account.use-case';
import { AccountProvisionForm } from '../account-provision-form';

const BASE = 'http://localhost:8080';

async function renderProvisionForm() {
    const view = await render(AccountProvisionForm, {
        providers: [
            provideHttpClient(withFetch()),
            provideRouter([]),
            { provide: AccountsGateway, useClass: AccountsHttpGateway },
            ProvisionAccountUseCase,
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

function fillCredentials(email: string, password: string): void {
    fireEvent.input(screen.getByLabelText('E-mail'), { target: { value: email } });
    fireEvent.input(screen.getByLabelText('Senha inicial'), { target: { value: password } });
}

describe('AccountProvisionForm (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('barra o envio sem papel selecionado (validação local, sem rede)', async () => {
        await renderProvisionForm();

        fillCredentials('equipe@pizzify.com', '12345678');
        fireEvent.click(screen.getByRole('button', { name: 'Provisionar' }));

        await waitFor(() => expect(screen.getByText('Selecione ao menos um papel.')).toBeTruthy());
    });

    it('provisiona com ≥ 1 papel e navega para a lista de contas', async () => {
        mswServer.use(provisionOk(BASE, anAccountResponseBody({ roles: ['KITCHEN'] })));
        await renderProvisionForm();
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

        fillCredentials('equipe@pizzify.com', '12345678');
        fireEvent.click(screen.getByLabelText('COZINHA'));
        fireEvent.click(screen.getByRole('button', { name: 'Provisionar' }));

        await waitFor(() => expect(navigate).toHaveBeenCalledWith(['/admin/contas']));
    });

    it('409 de duplicidade sinaliza o e-mail já em uso', async () => {
        mswServer.use(provisionDuplicate(BASE));
        await renderProvisionForm();

        fillCredentials('existente@pizzify.com', '12345678');
        fireEvent.click(screen.getByLabelText('GERENTE'));
        fireEvent.click(screen.getByRole('button', { name: 'Provisionar' }));

        await waitFor(() => expect(screen.getByText('E-mail já em uso.')).toBeTruthy());
    });
});
