import { render, screen, fireEvent, waitFor } from '@testing-library/angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { ConfigStore } from '@core/config/config-store';
import { mswServer, customersPage } from '@testing/msw';
import { CustomersGateway } from '../../../application/ports/customers.gateway';
import { CustomersHttpGateway } from '../../../infrastructure/customers-http.gateway';
import { ListCustomersUseCase } from '../../../application/list-customers/list-customers.use-case';
import { CustomersPage } from '../customers-page';

const BASE = 'http://localhost:8080';

// ConfigStore pré-carregado: a página consulta a API já no ngOnInit (durante o render).
function configuredStore(): ConfigStore {
    const store = new ConfigStore();
    store.set({ apiBaseUrl: BASE, environmentName: 'test', requestTimeoutMs: 1000, featureFlags: {} });
    return store;
}

function renderCustomersPage() {
    return render(CustomersPage, {
        providers: [
            provideHttpClient(withFetch()),
            provideRouter([]),
            { provide: ConfigStore, useFactory: configuredStore },
            { provide: CustomersGateway, useClass: CustomersHttpGateway },
            ListCustomersUseCase,
        ],
    });
}

describe('CustomersPage (MSW)', () => {
    beforeAll(() => mswServer.listen({ onUnhandledRequest: 'error' } as never));
    afterEach(() => mswServer.resetHandlers());
    afterAll(() => mswServer.close());

    it('lista os clientes retornados pela API', async () => {
        mswServer.use(
            customersPage(BASE, [
                { id: 'c1', name: 'Maria Silva', email: 'maria@exemplo.com' },
                { id: 'c2', name: 'João Souza', email: 'joao@exemplo.com' },
            ]),
        );

        await renderCustomersPage();

        await waitFor(() => expect(screen.getByText('Maria Silva')).toBeTruthy());
        expect(screen.getByText('João Souza')).toBeTruthy();
    });

    it('mostra o estado vazio quando não há clientes', async () => {
        mswServer.use(customersPage(BASE, []));

        await renderCustomersPage();

        await waitFor(() => expect(screen.getByText('Nenhum cliente encontrado.')).toBeTruthy());
    });

    it('navega para a próxima página', async () => {
        mswServer.use(
            customersPage(BASE, [{ id: 'c1', name: 'Página Um', email: 'p1@exemplo.com' }], {
                totalPages: 2,
            }),
        );
        await renderCustomersPage();
        await waitFor(() => expect(screen.getByText('Página Um')).toBeTruthy());

        mswServer.use(
            customersPage(BASE, [{ id: 'c2', name: 'Página Dois', email: 'p2@exemplo.com' }], {
                page: 1,
                totalPages: 2,
            }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Próxima' }));

        await waitFor(() => expect(screen.getByText('Página Dois')).toBeTruthy());
    });
});
