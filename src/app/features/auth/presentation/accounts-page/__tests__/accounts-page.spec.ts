import { render, screen, fireEvent, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { mswServer, accountsPage } from '@testing/msw';
import { AccountsGateway } from '../../../application/ports/accounts.gateway';
import { AccountsHttpGateway } from '../../../infrastructure/accounts-http.gateway';
import { ListAccountsUseCase } from '../../../application/list-accounts/list-accounts.use-case';
import { AccountsPage } from '../accounts-page';

const BASE = 'http://localhost:8080';

// ConfigStore pré-carregado: a AccountsPage consulta a API já no ngOnInit (durante o render),
// então a config precisa existir ANTES de o componente iniciar.
function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({
        apiBaseUrl: BASE,
        environmentName: 'test',
        requestTimeoutMs: 1000,
        featureFlags: {},
    });
    return store;
}

function renderAccountsPage() {
    return render(AccountsPage, {
        providers: [
            provideHttpClient(withFetch()),
            provideRouter([]),
            { provide: ConfigStore, useFactory: configuredStore },
            { provide: AccountsGateway, useClass: AccountsHttpGateway },
            ListAccountsUseCase,
        ],
    });
}

describe('AccountsPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('lista as contas retornadas pela API ao iniciar', async () => {
        mswServer.use(
            accountsPage(BASE, [
                { id: 'a1', loginIdentifier: 'gerente@pizzify.com', roles: ['MANAGER'] },
                { id: 'a2', loginIdentifier: 'cozinha@pizzify.com', roles: ['KITCHEN'] },
            ]),
        );

        await renderAccountsPage();

        await waitFor(() => expect(screen.getByText('gerente@pizzify.com')).toBeTruthy());
        expect(screen.getByText('cozinha@pizzify.com')).toBeTruthy();
    });

    it('mostra o estado vazio quando a API não retorna contas', async () => {
        mswServer.use(accountsPage(BASE, []));

        await renderAccountsPage();

        await waitFor(() => expect(screen.getByText('Nenhuma conta encontrada.')).toBeTruthy());
    });

    it('recarrega ao aplicar o filtro de papel', async () => {
        mswServer.use(accountsPage(BASE, [{ id: 'a1', loginIdentifier: 'inicial@pizzify.com' }]));
        await renderAccountsPage();
        await waitFor(() => expect(screen.getByText('inicial@pizzify.com')).toBeTruthy());

        // Troca o retorno e dispara o filtro: a lista deve refletir a nova consulta.
        mswServer.use(
            accountsPage(BASE, [{ id: 'a2', loginIdentifier: 'filtrada@pizzify.com', roles: ['MANAGER'] }]),
        );
        const roleSelect = screen.getAllByRole('combobox')[0];
        fireEvent.change(roleSelect, { target: { value: 'GERENTE' } });

        await waitFor(() => expect(screen.getByText('filtrada@pizzify.com')).toBeTruthy());
    });
});
